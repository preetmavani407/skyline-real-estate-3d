import { checkRateLimit } from "./utils";

/**
 * Multi-region serverless rate limiter supporting Upstash Redis REST API.
 * Gracefully falls back to single-instance in-memory sliding-window limiting
 * when UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN are not configured.
 */
export async function checkRateLimitAsync(
  key: string,
  limit = 30,
  windowSec = 60
): Promise<{ allowed: boolean; remaining: number; backend: "upstash" | "memory" }> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (url && token) {
    try {
      const redisKey = `skyline:rl:${key}`;
      const res = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          ["INCR", redisKey],
          ["EXPIRE", redisKey, windowSec, "NX"],
        ]),
        signal: AbortSignal.timeout(2500),
      });

      if (res.ok) {
        const results = (await res.json()) as Array<{ result?: number }>;
        const count = Number(results?.[0]?.result ?? 1);
        return {
          allowed: count <= limit,
          remaining: Math.max(0, limit - count),
          backend: "upstash",
        };
      }
    } catch {
      // Fall back to in-memory limiter if Upstash is temporarily unreachable
    }
  }

  const mem = checkRateLimit(key, limit, windowSec * 1000);
  return { ...mem, backend: "memory" };
}
