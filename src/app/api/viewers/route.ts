import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/security/rate-limiter';

const globalForViewers = globalThis as unknown as {
  __andmActiveViewers?: Map<string, number>;
  __andmLastViewerCleanup?: number;
};

const activeViewers =
  globalForViewers.__andmActiveViewers ??
  (globalForViewers.__andmActiveViewers = new Map<string, number>());

const VIEWER_TTL_MS = 45000;
const CLEANUP_INTERVAL_MS = 5000;
const MAX_VIEWERS = 5000;
const MAX_BODY_BYTES = 512;
const SESSION_ID_REGEX = /^[a-zA-Z0-9_-]{6,64}$/;

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
};

function cleanup(now: number, force = false) {
  const lastCleanup = globalForViewers.__andmLastViewerCleanup ?? 0;
  if (!force && now - lastCleanup < CLEANUP_INTERVAL_MS) {
    return;
  }
  globalForViewers.__andmLastViewerCleanup = now;

  for (const [id, lastSeen] of activeViewers.entries()) {
    if (now - lastSeen > VIEWER_TTL_MS) {
      activeViewers.delete(id);
    }
  }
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

  const now = Date.now();
  cleanup(now);
  const count = Math.max(1, activeViewers.size);
  return NextResponse.json({ viewers: count }, { headers: NO_STORE_HEADERS });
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

  const contentLength = parseInt(req.headers.get('content-length') || '0', 10);
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: 'Payload too large' },
      { status: 413, headers: NO_STORE_HEADERS }
    );
  }

  let rawText = '';
  try {
    rawText = await req.text();
  } catch {
    return NextResponse.json(
      { error: 'Invalid request body' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (Buffer.byteLength(rawText, 'utf8') > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: 'Payload too large' },
      { status: 413, headers: NO_STORE_HEADERS }
    );
  }

  const now = Date.now();
  try {
    const body = rawText ? (JSON.parse(rawText) as { sessionId?: unknown; action?: unknown }) : {};
    const sessionId = body?.sessionId;
    const action = body?.action;

    if (typeof sessionId === 'string' && SESSION_ID_REGEX.test(sessionId)) {
      if (action === 'leave') {
        activeViewers.delete(sessionId);
      } else {
        if (!activeViewers.has(sessionId) && activeViewers.size >= MAX_VIEWERS) {
          cleanup(now, true);
          if (activeViewers.size >= MAX_VIEWERS) {
            const oldestKey = activeViewers.keys().next().value;
            if (oldestKey) activeViewers.delete(oldestKey);
          }
        }
        activeViewers.set(sessionId, now);
      }
    }
  } catch {
    return NextResponse.json(
      { error: 'Malformed JSON' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  cleanup(now);
  const count = Math.max(1, activeViewers.size);
  return NextResponse.json({ viewers: count }, { headers: NO_STORE_HEADERS });
}
