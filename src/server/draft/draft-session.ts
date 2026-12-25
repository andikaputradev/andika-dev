import 'server-only';
import { cookies, draftMode } from 'next/headers';
import { cache } from 'react';
import { env } from '@/config/env';
import { systemClock } from '@/server/clock';
import { verifyPreviewToken, type PreviewVerification } from '@/server/security/preview-token';

const secure = env.SITE_URL.startsWith('https://');
const DRAFT_COOKIE = secure ? '__Host-pratinjau' : 'pratinjau';

export function readDraftToken(token: string): PreviewVerification {
  return verifyPreviewToken(env.PREVIEW_TOKEN_SECRET, token, systemClock.now());
}

export async function openDraftSession(token: string, expiresAt: Date): Promise<void> {
  (await draftMode()).enable();
  (await cookies()).set(DRAFT_COOKIE, token, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
    expires: expiresAt,
  });
}

export async function closeDraftSession(): Promise<void> {
  (await draftMode()).disable();
  (await cookies()).delete({ name: DRAFT_COOKIE, path: '/', secure });
}

export const draftPath = cache(async (): Promise<string | null> => {
  if (!(await draftMode()).isEnabled) return null;
  const token = (await cookies()).get(DRAFT_COOKIE)?.value;
  if (token === undefined) return null;
  const verified = readDraftToken(token);
  return verified.ok ? verified.path : null;
});
