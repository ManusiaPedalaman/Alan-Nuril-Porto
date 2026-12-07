import { createHash } from 'crypto';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limiter';

const COUNT_KEY = 'andm:{views}:count';
const CYCLE_KEY = 'andm:{views}:cycle';
const SEEN_SET_KEY = 'andm:{views}:seen';
const MAX_VIEWS_PER_CYCLE = 1000;
const VISITOR_ID_REGEX = /^[a-zA-Z0-9_-]{12,128}$/;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
};

const LUA_RECORD_VIEW_SCRIPT = `
local countKey = KEYS[1]
local cycleKey = KEYS[2]
local seenKey = KEYS[3]
local visitorHash = ARGV[1]
local maxViews = tonumber(ARGV[2])

local count = tonumber(redis.call('GET', countKey) or '0')
local cycle = tonumber(redis.call('GET', cycleKey) or '1')
if not cycle or cycle < 1 then cycle = 1 end

if count > maxViews then
  redis.call('DEL', seenKey)
  cycle = cycle + 1
  count = 0
  redis.call('SET', cycleKey, tostring(cycle))
  redis.call('SET', countKey, '0')
end

local added = redis.call('SADD', seenKey, visitorHash)
if added == 1 then
  count = count + 1
  if count > maxViews then
    redis.call('DEL', seenKey)
    redis.call('SADD', seenKey, visitorHash)
    cycle = cycle + 1
    count = 1
    redis.call('SET', cycleKey, tostring(cycle))
    redis.call('SET', countKey, '1')
    return {1, cycle, 1}
  end
  redis.call('SET', countKey, tostring(count))
  redis.call('SET', cycleKey, tostring(cycle))
  return {count, cycle, 0}
end

if count < 1 then
  count = 1
  redis.call('SET', countKey, '1')
end
redis.call('SET', cycleKey, tostring(cycle))
return {count, cycle, 0}
`;

const globalForViews = globalThis as unknown as {
  __andmTotalViewsFallback?: number;
  __andmViewsCycleFallback?: number;
  __andmSeenVisitorsFallback?: Set<string>;
};

function getUpstashConfig(): { url: string; token: string } | null {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ''
  ).trim();
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    ''
  ).trim();

  if (!url.startsWith('https://') || !token) {
    return null;
  }

  return { url: url.replace(/\/+$/, ''), token };
}

function hashVisitorIdentifier(rawId: string, saltSource: string): string {
  const salt = (
    process.env.VIEWER_IP_SALT ||
    saltSource ||
    'andm-views-local-salt'
  ).trim();
  return createHash('sha256').update(`${salt}:${rawId}`).digest('hex').slice(0, 32);
}

async function runUpstashCommand(
  url: string,
  token: string,
  command: string[]
): Promise<unknown> {
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(command),
    cache: 'no-store',
    signal: AbortSignal.timeout(4000),
  });

  if (!res.ok) {
    throw new Error(`Upstash REST error: ${res.status}`);
  }

  const data = (await res.json()) as { result?: unknown; error?: string };
  if (data.error) {
    throw new Error(data.error);
  }
  return data.result;
}

function normalizePositiveInt(raw: unknown, fallback: number): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n < 1) {
    return fallback;
  }
  return Math.floor(n);
}

async function readUpstashState(
  url: string,
  token: string
): Promise<{ viewers: number; cycle: number }> {
  const [rawCount, rawCycle] = await Promise.all([
    runUpstashCommand(url, token, ['GET', COUNT_KEY]),
    runUpstashCommand(url, token, ['GET', CYCLE_KEY]),
  ]);

  let viewers = normalizePositiveInt(rawCount, 1);
  let cycle = normalizePositiveInt(rawCycle, 1);

  if (viewers > MAX_VIEWS_PER_CYCLE) {
    viewers = 1;
    cycle += 1;
    await Promise.all([
      runUpstashCommand(url, token, ['DEL', SEEN_SET_KEY]),
      runUpstashCommand(url, token, ['SET', COUNT_KEY, '1']),
      runUpstashCommand(url, token, ['SET', CYCLE_KEY, String(cycle)]),
    ]);
  }

  return { viewers, cycle };
}

function getFallbackState(): { viewers: number; cycle: number } {
  const viewers = normalizePositiveInt(globalForViews.__andmTotalViewsFallback, 1);
  const cycle = normalizePositiveInt(globalForViews.__andmViewsCycleFallback, 1);
  return {
    viewers: viewers > MAX_VIEWS_PER_CYCLE ? 1 : viewers,
    cycle,
  };
}

function recordFallbackView(visitorHash: string): {
  viewers: number;
  cycle: number;
  resetOccurred: boolean;
} {
  let count = globalForViews.__andmTotalViewsFallback ?? 0;
  let cycle = normalizePositiveInt(globalForViews.__andmViewsCycleFallback, 1);
  const seenSet =
    globalForViews.__andmSeenVisitorsFallback ??
    (globalForViews.__andmSeenVisitorsFallback = new Set<string>());

  if (count > MAX_VIEWS_PER_CYCLE) {
    seenSet.clear();
    cycle += 1;
    count = 0;
  }

  if (!seenSet.has(visitorHash)) {
    const next = count + 1;
    if (next > MAX_VIEWS_PER_CYCLE) {
      seenSet.clear();
      seenSet.add(visitorHash);
      cycle += 1;
      count = 1;
      globalForViews.__andmTotalViewsFallback = count;
      globalForViews.__andmViewsCycleFallback = cycle;
      return { viewers: count, cycle, resetOccurred: true };
    }

    seenSet.add(visitorHash);
    count = next;
    globalForViews.__andmTotalViewsFallback = count;
    globalForViews.__andmViewsCycleFallback = cycle;
    return { viewers: Math.max(1, count), cycle, resetOccurred: false };
  }

  count = Math.max(1, count);
  globalForViews.__andmTotalViewsFallback = count;
  globalForViews.__andmViewsCycleFallback = cycle;
  return { viewers: count, cycle, resetOccurred: false };
}

async function extractVisitorIdentifier(
  req: NextRequest,
  clientIp: string
): Promise<string> {
  try {
    const body = (await req.json()) as { visitorId?: unknown } | null;
    const candidate = typeof body?.visitorId === 'string' ? body.visitorId.trim() : '';
    if (VISITOR_ID_REGEX.test(candidate)) {
      return `vid:${candidate}`;
    }
  } catch {
    // Ignore empty or non-JSON bodies cleanly and fall back to IP
  }
  return `ip:${clientIp}`;
}

export async function GET(req: NextRequest) {
  const clientIp = getClientIp(req.headers);
  const rl = checkRateLimit(`viewers_get_${clientIp}`, 90, 60);
  if (!rl.success) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { status: 429, headers: { ...NO_STORE_HEADERS, 'Retry-After': rl.reset.toString() } }
    );
  }

  const config = getUpstashConfig();
  if (!config) {
    return NextResponse.json(
      { ...getFallbackState(), maxViews: MAX_VIEWS_PER_CYCLE },
      { headers: NO_STORE_HEADERS }
    );
  }

  try {
    const state = await readUpstashState(config.url, config.token);
    return NextResponse.json(
      { ...state, maxViews: MAX_VIEWS_PER_CYCLE },
      { headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { ...getFallbackState(), maxViews: MAX_VIEWS_PER_CYCLE },
      { headers: NO_STORE_HEADERS }
    );
  }
}

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req.headers);
  const rl = checkRateLimit(`viewers_post_${clientIp}`, 30, 60);
  if (!rl.success) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { status: 429, headers: { ...NO_STORE_HEADERS, 'Retry-After': rl.reset.toString() } }
    );
  }

  const config = getUpstashConfig();
  const rawIdentifier = await extractVisitorIdentifier(req, clientIp);
  const visitorHash = hashVisitorIdentifier(rawIdentifier, config?.token ?? '');

  if (!config) {
    const { viewers, cycle } = recordFallbackView(visitorHash);
    return NextResponse.json(
      { viewers, cycle, maxViews: MAX_VIEWS_PER_CYCLE },
      { headers: NO_STORE_HEADERS }
    );
  }

  try {
    const result = await runUpstashCommand(config.url, config.token, [
      'EVAL',
      LUA_RECORD_VIEW_SCRIPT,
      '3',
      COUNT_KEY,
      CYCLE_KEY,
      SEEN_SET_KEY,
      visitorHash,
      String(MAX_VIEWS_PER_CYCLE),
    ]);

    if (Array.isArray(result) && result.length >= 2) {
      const viewers = normalizePositiveInt(result[0], 1);
      const cycle = normalizePositiveInt(result[1], 1);
      return NextResponse.json(
        { viewers, cycle, maxViews: MAX_VIEWS_PER_CYCLE },
        { headers: NO_STORE_HEADERS }
      );
    }

    const fallbackState = await readUpstashState(config.url, config.token);
    return NextResponse.json(
      { ...fallbackState, maxViews: MAX_VIEWS_PER_CYCLE },
      { headers: NO_STORE_HEADERS }
    );
  } catch {
    const { viewers, cycle } = recordFallbackView(visitorHash);
    return NextResponse.json(
      { viewers, cycle, maxViews: MAX_VIEWS_PER_CYCLE },
      { headers: NO_STORE_HEADERS }
    );
  }
}
