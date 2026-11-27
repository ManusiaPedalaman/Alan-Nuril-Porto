/**
 * Rate Limiter berbasis Sliding Window (In-Memory) dengan batas maksimum entri
 * untuk mencegah memory exhaustion saat banjir IP/bot.
 */

interface RateLimitRecord {
  timestamps: number[];
}

const MAX_STORE_ENTRIES = 10000;
const rateLimitStore = new Map<string, RateLimitRecord>();

// Bersihkan cache secara berkala setiap 5 menit untuk mencegah memory leak
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    rateLimitStore.forEach((record, key) => {
      const activeTimestamps = record.timestamps.filter((ts: number) => now - ts < 60000);
      if (activeTimestamps.length === 0) {
        rateLimitStore.delete(key);
      } else {
        rateLimitStore.set(key, { timestamps: activeTimestamps });
      }
    });
  }, 5 * 60 * 1000);
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

function evictOldestIfNeeded(now: number, windowMs: number) {
  if (rateLimitStore.size < MAX_STORE_ENTRIES) return;
  for (const [key, rec] of rateLimitStore.entries()) {
    const active = rec.timestamps.filter((ts) => now - ts < windowMs);
    if (active.length === 0) {
      rateLimitStore.delete(key);
    }
    if (rateLimitStore.size < MAX_STORE_ENTRIES) return;
  }
  // Evict oldest insertion-ordered keys if still at capacity
  const excess = rateLimitStore.size - MAX_STORE_ENTRIES + 1;
  let removed = 0;
  for (const key of rateLimitStore.keys()) {
    rateLimitStore.delete(key);
    removed += 1;
    if (removed >= excess) break;
  }
}

export function checkRateLimit(
  identifier: string,
  limit: number = 5,
  windowSeconds: number = 60
): RateLimitResult {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const record = rateLimitStore.get(identifier);

  // Filter timestamp yang berada di dalam window aktif
  const validTimestamps = record
    ? record.timestamps.filter((ts) => now - ts < windowMs)
    : [];

  if (validTimestamps.length >= limit) {
    const oldest = validTimestamps[0];
    const resetTime = Math.ceil((oldest + windowMs - now) / 1000);

    return {
      success: false,
      limit,
      remaining: 0,
      reset: Math.max(1, resetTime),
    };
  }

  if (!record) {
    evictOldestIfNeeded(now, windowMs);
  }

  validTimestamps.push(now);
  rateLimitStore.set(identifier, { timestamps: validTimestamps });

  return {
    success: true,
    limit,
    remaining: limit - validTimestamps.length,
    reset: windowSeconds,
  };
}

function normalizeIp(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.split(',')[0]?.trim().slice(0, 64) || '';
  if (!trimmed || !/^[a-fA-F0-9:.]+$/.test(trimmed)) {
    return null;
  }
  return trimmed;
}

/**
 * Mendapatkan IP klien dengan memprioritaskan header proxy edge terpercaya
 * (Cloudflare / Vercel / Real-IP) sebelum x-forwarded-for.
 */
export function getClientIp(requestHeaders: Headers): string {
  return (
    normalizeIp(requestHeaders.get('cf-connecting-ip')) ||
    normalizeIp(requestHeaders.get('x-vercel-forwarded-for')) ||
    normalizeIp(requestHeaders.get('x-real-ip')) ||
    normalizeIp(requestHeaders.get('x-forwarded-for')) ||
    '127.0.0.1'
  );
}
