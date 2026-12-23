import type { NextRequest } from 'next/server';

// Best effort: counts live in this server process only, so they reset on
// restart and are not shared between serverless instances.
const MAX_TRACKED_KEYS = 10_000;
const hits = new Map<string, { count: number; resetAt: number }>();

/** Callers can forge this unless a trusted proxy sets the header. */
export const clientIp = (request: NextRequest) =>
  request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';

export function isRateLimited(key: string, limit: number, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = hits.get(key);

  if (!entry || entry.resetAt <= now) {
    if (hits.size >= MAX_TRACKED_KEYS) {
      hits.forEach((v, k) => {
        if (v.resetAt <= now) hits.delete(k);
      });
      if (hits.size >= MAX_TRACKED_KEYS) hits.clear();
    }
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }

  entry.count += 1;
  return entry.count > limit;
}
