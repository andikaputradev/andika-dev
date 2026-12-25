import 'server-only';
import { z } from 'zod';
import type { TurnstileVerifier } from '@/server/ports/turnstile-verifier';
import { postJson } from './http';

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const TIMEOUT_MS = 4000;
const MAX_TOKEN_LENGTH = 2048;
const ATTEMPTS = 2;
const PROVIDER_FAULTS = [
  'internal-error',
  'missing-input-secret',
  'invalid-input-secret',
  'bad-request',
];

const replySchema = z.object({
  success: z.boolean(),
  'error-codes': z.array(z.string()).default([]),
});

export function createTurnstileVerifier(
  secretKey: string,
  report: (codes: readonly string[]) => void,
): TurnstileVerifier {
  return {
    verify: async ({ token, idempotencyKey }) => {
      if (token === '' || token.length > MAX_TOKEN_LENGTH) return { ok: false, reason: 'invalid' };
      for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
        const outcome = await postJson({
          url: VERIFY_URL,
          body: { secret: secretKey, response: token, idempotency_key: idempotencyKey },
          timeoutMs: TIMEOUT_MS,
        });
        const reply = outcome.reached ? replySchema.safeParse(outcome.body) : undefined;
        if (reply?.success !== true) {
          report([outcome.reached ? `http-${outcome.status}` : outcome.reason]);
          continue;
        }
        if (reply.data.success) return { ok: true };
        const codes = reply.data['error-codes'];
        if (codes.includes('timeout-or-duplicate')) return { ok: false, reason: 'expired' };
        if (!codes.some((code) => PROVIDER_FAULTS.includes(code))) {
          return { ok: false, reason: 'invalid' };
        }
        report(codes);
        if (!codes.includes('internal-error')) break;
      }
      return { ok: false, reason: 'unavailable' };
    },
  };
}
