import { NextResponse, type NextFetchEvent, type NextRequest } from 'next/server';
import { CONTACT_PATH } from '@/lib/routes';
import { buildCsp } from '@/lib/security/csp';
import { hasSessionCookie } from '@/lib/security/session-cookie';
import { goneHtml } from '@/server/redirects/gone-page';
import { findLiveRedirect } from '@/server/redirects/live-redirects';
import type { LiveRedirect } from '@/server/redirects/redirect-lookup';

const LOGIN_PATH = '/admin/masuk';
const PREVIEW_PREFIX = '/admin/pratinjau/';
const PLAIN_PATH = /^(?:\/[A-Za-z0-9-]+)+$/;

const DRAFT_COOKIE = '__prerender_bypass';
const PERMANENT_MAX_AGE = 'public, max-age=3600';

function normalizedPath(pathname: string): string | null {
  try {
    return decodeURI(pathname).normalize('NFC').toLowerCase();
  } catch {
    return null;
  }
}

function applyRedirect(request: NextRequest, { toPath, statusCode }: LiveRedirect): NextResponse {
  if (toPath === null) {
    return new NextResponse(goneHtml, {
      status: 410,
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
    });
  }
  const internal = toPath.startsWith('/');
  const target = new URL(toPath, request.nextUrl.origin);
  if (internal) {
    for (const [name, value] of request.nextUrl.searchParams) {
      if (!target.searchParams.has(name)) target.searchParams.append(name, value);
    }
  }
  const permanent = statusCode === 301 || statusCode === 308;
  return NextResponse.redirect(target, {
    status: statusCode,
    headers: { 'Cache-Control': permanent ? PERMANENT_MAX_AGE : 'no-store' },
  });
}

async function publicResponse(request: NextRequest, event: NextFetchEvent): Promise<NextResponse> {
  const { pathname } = request.nextUrl;
  const isRead = request.method === 'GET' || request.method === 'HEAD';
  const path = normalizedPath(pathname);
  if (!isRead || path === null || request.cookies.has(DRAFT_COOKIE)) return NextResponse.next();
  const rule = await findLiveRedirect(path, (work) => {
    event.waitUntil(work);
  });
  if (rule !== undefined) return applyRedirect(request, rule);
  if (!PLAIN_PATH.test(pathname) || pathname === pathname.toLowerCase()) return NextResponse.next();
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

export async function proxy(request: NextRequest, event: NextFetchEvent): Promise<NextResponse> {
  const { pathname, search } = request.nextUrl;
  if (pathname === CONTACT_PATH) {
    return withNonce(request, 'contact', { 'X-Frame-Options': 'DENY' });
  }
  if (pathname !== '/admin' && !pathname.startsWith('/admin/')) {
    return publicResponse(request, event);
  }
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
    '/((?!(?:api|brand|design|kartu|_next|_vercel)(?:/|$)|(?:jasa|harga|portofolio|blog|testimoni|faq|kontak/terima-kasih)$|(?:favicon\\.ico|icon\\.svg|apple-icon\\.png|robots\\.txt|sitemap\\.xml|manifest\\.webmanifest|blog/rss\\.xml)$).+)',
  ],
};
