import { isInternalPath } from '@/features/content/rich-text/links';

const HOME = '/admin';

export function returnPath(value: unknown): string {
  if (typeof value !== 'string' || !isInternalPath(value)) return HOME;
  const { pathname, search } = new URL(value, 'https://andikadev.invalid');
  const inside = pathname === HOME || pathname.startsWith(`${HOME}/`);
  return inside && !pathname.startsWith(`${HOME}/masuk`) ? `${pathname}${search}` : HOME;
}
