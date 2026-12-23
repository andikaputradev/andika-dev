import { NextResponse, type NextRequest } from 'next/server';
import { env } from '@/config/env';
import { openDraftSession, readDraftToken } from '@/server/draft/draft-session';

const privateHeaders = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow, noarchive',
  'Referrer-Policy': 'no-referrer',
};

const messages = {
  invalid: 'Tautan pratinjau tidak sah. Buat tautan baru dari panel admin.',
  expired: 'Tautan pratinjau sudah kedaluwarsa. Buat tautan baru dari panel admin.',
} as const;

export async function GET(request: NextRequest): Promise<Response> {
  const verified = readDraftToken(request.nextUrl.searchParams.get('token') ?? '');
  if (!verified.ok) {
    return new NextResponse(messages[verified.reason], {
      status: verified.reason === 'expired' ? 410 : 401,
      headers: { ...privateHeaders, 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
  await openDraftSession(request.nextUrl.searchParams.get('token') ?? '', verified.expiresAt);
  return NextResponse.redirect(new URL(verified.path, env.SITE_URL), {
    status: 307,
    headers: privateHeaders,
  });
}
