export const SESSION_COOKIE_PREFIX = 'andikadev';

const names = [
  `${SESSION_COOKIE_PREFIX}.session_token`,
  `__Secure-${SESSION_COOKIE_PREFIX}.session_token`,
];

export function hasSessionCookie(cookies: { has: (name: string) => boolean }): boolean {
  return names.some((name) => cookies.has(name));
}
