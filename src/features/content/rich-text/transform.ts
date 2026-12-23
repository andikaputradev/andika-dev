import { splitInternalHref } from './links';
import type { BlockNode, InlineNode, RichTextDoc } from './types';

export function docFromText(text: string): RichTextDoc {
  return {
    type: 'doc',
    content: text
      .split(/\n{2,}/)
      .map((part) => part.replace(/\s+/g, ' ').trim())
      .filter((part) => part !== '')
      .map((part) => ({ type: 'paragraph', content: [{ type: 'text', text: part }] })),
  };
}

function rewriteHref(href: string, from: string, to: string): string {
  if (!href.startsWith('/')) return href;
  const { path, tail } = splitInternalHref(href);
  return path === from ? `${to}${tail}` : href;
}

function rewriteInline(nodes: InlineNode[] | undefined, from: string, to: string) {
  return nodes?.map((node): InlineNode => {
    if (node.type !== 'text' || node.marks === undefined) return node;
    return {
      ...node,
      marks: node.marks.map((mark) =>
        mark.type === 'link'
          ? { type: 'link', attrs: { href: rewriteHref(mark.attrs.href, from, to) } }
          : mark,
      ),
    };
  });
}

function rewriteBlock(node: BlockNode, from: string, to: string): BlockNode {
  switch (node.type) {
    case 'paragraph':
    case 'heading': {
      const content = rewriteInline(node.content, from, to);
      return content === undefined ? node : { ...node, content };
    }
    case 'bulletList':
    case 'orderedList':
      return {
        ...node,
        content: node.content.map((item) => ({
          ...item,
          content: item.content.map((child) => rewriteBlock(child, from, to)),
        })),
      };
    case 'blockquote':
    case 'callout':
      return { ...node, content: node.content.map((child) => rewriteBlock(child, from, to)) };
    case 'ctaButton':
      return node.attrs.target === 'internal'
        ? { ...node, attrs: { ...node.attrs, href: rewriteHref(node.attrs.href, from, to) } }
        : node;
    default:
      return node;
  }
}

export function rewriteInternalLinks(doc: RichTextDoc, from: string, to: string): RichTextDoc {
  return { type: 'doc', content: doc.content.map((node) => rewriteBlock(node, from, to)) };
}
