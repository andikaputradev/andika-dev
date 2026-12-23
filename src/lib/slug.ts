export const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const SLUG_MAX = 80;

export function slugify(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase()
    .replace(/&/g, ' dan ')
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, SLUG_MAX)
    .replace(/^-+|-+$/g, '');
}

export function withSlugSuffix(slug: string, suffix: number): string {
  const tail = `-${suffix}`;
  return `${slug.slice(0, SLUG_MAX - tail.length).replace(/-+$/, '')}${tail}`;
}
