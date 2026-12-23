import { NextResponse, type NextRequest } from 'next/server';
import { CONTACT_PATH } from '@/lib/routes';
import { buildCsp } from '@/lib/security/csp';
import { hasSessionCookie } from '@/lib/security/session-cookie';

const LOGIN_PATH = '/admin/masuk';
const PREVIEW_PREFIX = '/admin/pratinjau/';
const PLAIN_PATH = /^(?:\/[A-Za-z0-9-]+)+$/;

function lowercaseRedirect(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;
  if (!PLAIN_PATH.test(pathname)) return NextResponse.next();
  const target = request.nextUrl.clone();
  target.pathname = pathname.toLowerCase();
  return NextResponse.redirect(target, 308);
}

function withNonce(
  request: NextRequest,
  variant: 'contact' | 'admin' | 'preview',
  extra: Record<string, string>,
): NextResponse {
  const nonce = Buffer.from(crypto.getRandomValues(new Uint8Array(18))).toString('base64');
  const csp = buildCsp({
    variant,
    nonce,
    development: process.env.NODE_ENV === 'development',
    secure: request.nextUrl.protocol === 'https:',
  });
  const headers = new Headers(request.headers);
  headers.set('x-nonce', nonce);
  headers.set('Content-Security-Policy', csp);
  const response = NextResponse.next({ request: { headers } });
  for (const [name, value] of Object.entries({ 'Content-Security-Policy': csp, ...extra })) {
    response.headers.set(name, value);
  }
  return response;
}

export function proxy(request: NextRequest): NextResponse {
  const { pathname, search } = request.nextUrl;
  if (pathname === CONTACT_PATH) {
    return withNonce(request, 'contact', { 'X-Frame-Options': 'DENY' });
  }
  if (pathname !== '/admin' && !pathname.startsWith('/admin/')) return lowercaseRedirect(request);
  const isLogin = pathname === LOGIN_PATH || pathname.startsWith(`${LOGIN_PATH}/`);
  const isRead = request.method === 'GET' || request.method === 'HEAD';

  if (!isLogin && isRead && !hasSessionCookie(request.cookies)) {
    const target = new URL(LOGIN_PATH, request.url);
    if (pathname !== '/admin') {
      target.searchParams.set('lanjut', `${pathname}${search}`);
    }
    return NextResponse.redirect(target);
  }

  const isPreview = pathname.startsWith(PREVIEW_PREFIX);
  return withNonce(request, isPreview ? 'preview' : 'admin', {
    'X-Frame-Options': isPreview ? 'SAMEORIGIN' : 'DENY',
    'X-Robots-Tag': 'noindex, nofollow, noarchive',
  });
}

export const config = {
  matcher: [
    '/admin',
    '/admin/:path*',
    '/kontak',
    '/((?!api/)(?=[^A-Z]*[A-Z])[A-Za-z0-9-]+(?:/[A-Za-z0-9-]+)*)',
  ],
};
