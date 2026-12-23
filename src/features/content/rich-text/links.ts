const MAX_HREF = 2048;
const UNSAFE = /[\s\p{C}\\<>"'`]/u;
const EMAIL = /^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/;
const PHONE = /^\+?[0-9]{6,15}$/;

export function isInternalPath(href: string): boolean {
  return (
    href.length <= MAX_HREF && href.startsWith('/') && !href.startsWith('//') && !UNSAFE.test(href)
  );
}

export function isSafeHref(href: string): boolean {
  if (href.length === 0 || href.length > MAX_HREF || UNSAFE.test(href)) return false;
  if (href.startsWith('#')) return /^#[A-Za-z0-9-]+$/.test(href);
  if (href.startsWith('/')) return isInternalPath(href);
  if (href.startsWith('mailto:')) return EMAIL.test(href.slice(7));
  if (href.startsWith('tel:')) return PHONE.test(href.slice(4));
  if (!href.startsWith('https://') || !URL.canParse(href)) return false;
  const url = new URL(href);
  return url.protocol === 'https:' && url.username === '' && url.password === '';
}

export function splitInternalHref(href: string): { path: string; tail: string } {
  const index = href.search(/[?#]/);
  return index === -1
    ? { path: href, tail: '' }
    : { path: href.slice(0, index), tail: href.slice(index) };
}
