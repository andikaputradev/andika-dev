export interface RateLimitRule {
  limit: number;
  windowSeconds: number;
}

export interface RateLimiter {
  consume: (key: string, rules: readonly RateLimitRule[]) => Promise<void>;
}
