import 'server-only';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { getContainer } from '@/server/app-container';
import type { OwnerSession } from '@/server/services/auth-service';

export const currentSession = cache(async (): Promise<OwnerSession | undefined> => {
  const request = new Headers(await headers());
  request.set('cookie', (await cookies()).toString());
  return getContainer().services.auth.getSession(request);
});

export async function requireOwner(): Promise<OwnerSession> {
  const session = await currentSession();
  if (session === undefined) {
    redirect('/admin/masuk');
  }
  if (!session.twoFactorEnabled) {
    redirect('/admin/masuk/aktifkan');
  }
  return session;
}
