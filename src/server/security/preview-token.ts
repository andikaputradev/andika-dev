import 'server-only';
import { nanoid } from 'nanoid';
import { z } from 'zod';
import { isReserved } from '@/features/redirects/domain';
import { isInternalPath } from '@/features/content/rich-text/links';
import { openPayload, signPayload } from './signed-token';

export const PREVIEW_TOKEN_MINUTES = 15;
const PURPOSE = 'pratinjau';

const payloadSchema = z.object({
  path: z.string().refine((path) => isInternalPath(path) && !isReserved(path)),
  exp: z.number().int().positive(),
  nonce: z.string().length(21),
});

export type PreviewVerification =
  { ok: true; path: string; expiresAt: Date } | { ok: false; reason: 'invalid' | 'expired' };

export function createPreviewToken(secret: string, path: string, now: Date): string {
  return signPayload(
    secret,
    PURPOSE,
    payloadSchema.parse({
      path,
      exp: Math.floor(now.getTime() / 1000) + PREVIEW_TOKEN_MINUTES * 60,
      nonce: nanoid(21),
    }),
  );
}

export function verifyPreviewToken(secret: string, token: string, now: Date): PreviewVerification {
  const parsed = payloadSchema.safeParse(openPayload(secret, PURPOSE, token));
  if (!parsed.success) return { ok: false, reason: 'invalid' };
  const expiresAt = new Date(parsed.data.exp * 1000);
  return expiresAt <= now
    ? { ok: false, reason: 'expired' }
    : { ok: true, path: parsed.data.path, expiresAt };
}
