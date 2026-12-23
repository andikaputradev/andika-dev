import { NextResponse, type NextRequest } from 'next/server';
import { env } from '@/config/env';
import { closeDraftSession } from '@/server/draft/draft-session';

export async function POST(request: NextRequest): Promise<Response> {
  if (request.headers.get('origin') !== new URL(env.SITE_URL).origin) {
    return new NextResponse('Permintaan ditolak.', { status: 403 });
  }
  await closeDraftSession();
  return NextResponse.redirect(new URL('/', env.SITE_URL), {
    status: 303,
    headers: { 'Cache-Control': 'private, no-store' },
  });
}
