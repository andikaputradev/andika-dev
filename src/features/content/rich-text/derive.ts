import { slugify } from '@/lib/slug';
import { splitInternalHref } from './links';
import type { BlockNode, InlineNode, RichTextDoc } from './types';

export interface DerivedHeading {
  id: string;
  level: 2 | 3 | 4;
  text: string;
}

export interface DerivedImage {
  mediaId: string;
  alt: string;
}

export interface DerivedLink {
  href: string;
  text: string;
}

export interface DerivedContent {
  plainText: string;
  wordCount: number;
  readingMinutes: number;
  headings: DerivedHeading[];
  images: DerivedImage[];
  mediaIds: string[];
  links: DerivedLink[];
  internalPaths: string[];
}

export const WORDS_PER_MINUTE = 200;

export function inlineText(nodes: InlineNode[] | undefined): string {
  return (nodes ?? []).map((node) => (node.type === 'text' ? node.text : ' ')).join('');
}

export function countWords(text: string): number {
  return text.match(/[\p{L}\p{N}]+(?:['.-][\p{L}\p{N}]+)*/gu)?.length ?? 0;
}

export function visitBlocks(nodes: readonly BlockNode[], visit: (node: BlockNode) => void): void {
  for (const node of nodes) {
    visit(node);
    if (node.type === 'bulletList' || node.type === 'orderedList') {
      for (const item of node.content) visitBlocks(item.content, visit);
    } else if (node.type === 'blockquote' || node.type === 'callout') {
      visitBlocks(node.content, visit);
    }
  }
}

export function createHeadingIds(): (text: string) => string {
  const used = new Map<string, number>();
  return (text) => {
    const base = slugify(text) || 'bagian';
    let candidate = base;
    let count = used.get(base) ?? 0;
    while (used.has(candidate)) {
      count += 1;
      candidate = `${base}-${count + 1}`;
    }
    used.set(base, count);
    used.set(candidate, 0);
    return candidate;
  };
}

function collectLinks(nodes: InlineNode[] | undefined): DerivedLink[] {
  const links: DerivedLink[] = [];
  for (const node of nodes ?? []) {
    if (node.type !== 'text') continue;
    const mark = node.marks?.find((item) => item.type === 'link');
    if (mark === undefined) continue;
    links.push({ href: mark.attrs.href, text: node.text });
  }
  return links;
}

export function deriveContent(doc: RichTextDoc): DerivedContent {
  const parts: string[] = [];
  const headings: DerivedHeading[] = [];
  const images: DerivedImage[] = [];
  const links: DerivedLink[] = [];
  const headingId = createHeadingIds();
  visitBlocks(doc.content, (node) => {
    switch (node.type) {
      case 'paragraph':
        parts.push(inlineText(node.content));
        links.push(...collectLinks(node.content));
        break;
      case 'heading': {
        const text = inlineText(node.content).trim();
        parts.push(text);
        links.push(...collectLinks(node.content));
        headings.push({ id: headingId(text), level: node.attrs.level, text });
        break;
      }
      case 'codeBlock':
        parts.push((node.content ?? []).map((part) => part.text).join(''));
        break;
      case 'image':
        images.push({ mediaId: node.attrs.mediaId, alt: node.attrs.alt });
        if (node.attrs.caption !== null) parts.push(node.attrs.caption);
        break;
      case 'ctaButton':
        if (node.attrs.target === 'internal') {
          links.push({ href: node.attrs.href, text: node.attrs.label });
        }
        break;
      default:
        break;
    }
  });
  const plainText = parts
    .map((part) => part.trim())
    .filter((part) => part !== '')
    .join('\n');
  const wordCount = countWords(plainText);
  return {
    plainText,
    wordCount,
    readingMinutes: Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE)),
    headings,
    images,
    mediaIds: [...new Set(images.map((image) => image.mediaId))],
    links,
    internalPaths: [
      ...new Set(
        links
          .filter((link) => link.href.startsWith('/'))
          .map((link) => splitInternalHref(link.href).path),
      ),
    ],
  };
}

export function suggestExcerpt(plainText: string, max = 155): string {
  const flat = plainText.replace(/\s+/g, ' ').trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max + 1);
  const boundary = cut.lastIndexOf(' ');
  return `${cut.slice(0, boundary > 40 ? boundary : max).replace(/[,;:.\s]+$/, '')}.`;
}
