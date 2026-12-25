type TurnstileVerdict = { ok: true } | { ok: false; reason: 'invalid' | 'expired' | 'unavailable' };

export interface TurnstileVerifier {
  verify: (attempt: { token: string; idempotencyKey: string }) => Promise<TurnstileVerdict>;
}
