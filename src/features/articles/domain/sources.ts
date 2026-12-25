import type { DerivedContent } from '@/features/content/rich-text/derive';

export interface ArticleSource {
  href: string;
  text: string;
  host: string;
}

const OWN_SECTION = /\b(sumber|rujukan|referensi)\b/i;

export function articleSources({
  headings,
  links,
}: Pick<DerivedContent, 'headings' | 'links'>): ArticleSource[] {
  if (headings.some(({ text }) => OWN_SECTION.test(text))) return [];
  const byHref = new Map<string, ArticleSource>();
  for (const { href, text } of links) {
    if (!href.startsWith('https://') || byHref.has(href)) continue;
    byHref.set(href, { href, text: text.trim(), host: new URL(href).hostname });
  }
  return [...byHref.values()];
}
