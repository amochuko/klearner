import { appConfig } from "./appConfig";

const buckers = new Map<string, { token: number; lastRefill: number }>();

/**
 *  This is a simple rate-limiter by IP to prevent system abuse
 * 
 * Rate limiter is intentionally minimal and in-memory (suitable for 
 * development and low traffic). For production, 
 * replace with Redis-backed rate limiter (e.g., rate-limiter-flexible) 
 * so limits persist across instances.
 * 
 * @param ip string
 * @returns boolean
 */
export function rateLimiterToken(ip: string) {
  const now = Date.now();
  const bucker = buckers.get(ip) || {
    token: appConfig.RATE_LIMIT_TOKENS,
    lastRefill: now,
  };

  // Refill
  const elapsed = now - bucker.lastRefill;
  if (elapsed > 0) {
    const refill =
      Math.floor(elapsed / appConfig.RATE_LIMIT_WINDOW_MS) *
      appConfig.RATE_LIMIT_TOKENS;

    if (refill > 0) {
      bucker.token = Math.min(
        appConfig.RATE_LIMIT_TOKENS,
        bucker.token + refill
      );
      bucker.lastRefill = now;
    }
  }

  if (bucker.token <= 0) {
    buckers.set(ip, bucker);

    return false;
  }

  bucker.token -= 1;
  buckers.set(ip, bucker);
  return true;
}
