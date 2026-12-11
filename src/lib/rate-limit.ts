/**
 * Lightweight in-memory sliding-window rate limiter for API routes
 * (protects login, booking, inquiry, and review submission endpoints).
 */

interface Bucket {
  count: number;
  resetAt: number;
}

const globalForRateLimit = globalThis as unknown as {
  __cgRateBuckets?: Map<string, Bucket>;
};

const buckets = globalForRateLimit.__cgRateBuckets ?? new Map<string, Bucket>();
globalForRateLimit.__cgRateBuckets = buckets;

export function checkRateLimit(
  key: string,
  maxRequests = 20,
  windowMs = 60_000
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    const fresh: Bucket = { count: 1, resetAt: now + windowMs };
    buckets.set(key, fresh);
    return { allowed: true, remaining: maxRequests - 1, resetAt: fresh.resetAt };
  }
  existing.count += 1;
  buckets.set(key, existing);
  return {
    allowed: existing.count <= maxRequests,
    remaining: Math.max(0, maxRequests - existing.count),
    resetAt: existing.resetAt,
  };
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") || "127.0.0.1";
}
