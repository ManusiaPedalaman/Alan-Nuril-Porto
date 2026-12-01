import { createHash } from 'crypto';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limiter';

const REDIS_KEY = 'andm:total_views';
const IP_SEEN_KEY_PREFIX = 'andm:seen:';
const IP_DEDUPE_TTL_SECONDS = 86_400; // 24 hours
const MAX_VIEWS = 1_000_000_000;
const MAX_FALLBACK_SEEN_IPS = 5_000;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
};

const globalForViews = globalThis as unknown as {
  __andmTotalViewsFallback?: number;
  __andmSeenIpFallback?: Map<string, number>;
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

function hashClientIp(ip: string, saltSource: string): string {
  const salt = (
    process.env.VIEWER_IP_SALT ||
    saltSource ||
    'andm-views-local-salt'
  ).trim();
  return createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 32);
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

async function readUpstashCount(url: string, token: string): Promise<number> {
  const raw = await runUpstashCommand(url, token, ['GET', REDIS_KEY]);
  let count = raw === null || raw === undefined ? 1 : Number(raw);
  if (!Number.isFinite(count) || count < 1) {
    return 1;
  }
  if (count > MAX_VIEWS) {
    await runUpstashCommand(url, token, ['SET', REDIS_KEY, '1']);
    return 1;
  }
  return Math.floor(count);
}

function getFallbackCount(): number {
  return Math.max(1, globalForViews.__andmTotalViewsFallback ?? 1);
}

function incrementFallbackCount(): number {
  const current = globalForViews.__andmTotalViewsFallback ?? 0;
  let next = current + 1;
  if (next > MAX_VIEWS) {
    next = 1;
  }
  globalForViews.__andmTotalViewsFallback = next;
  return Math.max(1, next);
}

function markSeenFallbackAndShouldIncrement(ipHash: string, now: number): boolean {
  const seenMap =
    globalForViews.__andmSeenIpFallback ??
    (globalForViews.__andmSeenIpFallback = new Map<string, number>());
  const ttlMs = IP_DEDUPE_TTL_SECONDS * 1000;

  for (const [key, seenAt] of seenMap.entries()) {
    if (now - seenAt >= ttlMs) {
      seenMap.delete(key);
    }
  }

  if (seenMap.has(ipHash)) {
    return false;
  }

  if (seenMap.size >= MAX_FALLBACK_SEEN_IPS) {
    const oldestKey = seenMap.keys().next().value;
    if (oldestKey) {
      seenMap.delete(oldestKey);
    }
  }

  seenMap.set(ipHash, now);
  return true;
}

export async function GET(req: NextRequest) {
  const clientIp = getClientIp(req.headers);
  const rl = checkRateLimit(`viewers_get_${clientIp}`, 60, 60);
  if (!rl.success) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { status: 429, headers: { ...NO_STORE_HEADERS, 'Retry-After': rl.reset.toString() } }
    );
  }

  const config = getUpstashConfig();
  if (!config) {
    return NextResponse.json({ viewers: getFallbackCount() }, { headers: NO_STORE_HEADERS });
  }

  try {
    const count = await readUpstashCount(config.url, config.token);
    return NextResponse.json({ viewers: count }, { headers: NO_STORE_HEADERS });
  } catch {
    return NextResponse.json({ viewers: getFallbackCount() }, { headers: NO_STORE_HEADERS });
  }
}

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req.headers);
  const rl = checkRateLimit(`viewers_post_${clientIp}`, 10, 60);
  if (!rl.success) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { status: 429, headers: { ...NO_STORE_HEADERS, 'Retry-After': rl.reset.toString() } }
    );
  }

  const config = getUpstashConfig();
  const ipHash = hashClientIp(clientIp, config?.token ?? '');

  if (!config) {
    const viewers = markSeenFallbackAndShouldIncrement(ipHash, Date.now())
      ? incrementFallbackCount()
      : getFallbackCount();
    return NextResponse.json({ viewers }, { headers: NO_STORE_HEADERS });
  }

  try {
    const markResult = await runUpstashCommand(config.url, config.token, [
      'SET',
      `${IP_SEEN_KEY_PREFIX}${ipHash}`,
      '1',
      'EX',
      String(IP_DEDUPE_TTL_SECONDS),
      'NX',
    ]);

    if (markResult !== 'OK') {
      const current = await readUpstashCount(config.url, config.token);
      return NextResponse.json({ viewers: current }, { headers: NO_STORE_HEADERS });
    }

    const raw = await runUpstashCommand(config.url, config.token, ['INCR', REDIS_KEY]);
    let count = Number(raw);
    if (!Number.isFinite(count) || count < 1 || count > MAX_VIEWS) {
      await runUpstashCommand(config.url, config.token, ['SET', REDIS_KEY, '1']);
      count = 1;
    }

    return NextResponse.json({ viewers: Math.floor(count) }, { headers: NO_STORE_HEADERS });
  } catch {
    const viewers = markSeenFallbackAndShouldIncrement(ipHash, Date.now())
      ? incrementFallbackCount()
      : getFallbackCount();
    return NextResponse.json({ viewers }, { headers: NO_STORE_HEADERS });
  }
}
