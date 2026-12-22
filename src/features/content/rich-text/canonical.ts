import { normalizeDashes } from '@/lib/typography';
import type { BlockNode, InlineNode, ListItemNode, Mark, RichTextDoc } from './types';

const markOrder = ['link', 'bold', 'italic', 'strike', 'code'] as const;

function canonicalMarks(marks: Mark[] | undefined): Mark[] {
  if (marks === undefined) return [];
  const byType = new Map(marks.map((mark) => [mark.type, mark]));
  return markOrder.flatMap((type): Mark[] => {
    const mark = byType.get(type);
    if (mark === undefined) return [];
    return [
      mark.type === 'link'
        ? { type: 'link', attrs: { href: mark.attrs.href } }
        : { type: mark.type },
    ];
  });
}

function cleanInlineText(value: string): string {
  return normalizeDashes(value.replace(/[\n\r\t]+/g, ' ').replace(/\p{Cc}/gu, ''));
}

function canonicalInline(nodes: InlineNode[] | undefined): InlineNode[] {
  const result: InlineNode[] = [];
  let lastKey = '';
  for (const node of nodes ?? []) {
    if (node.type === 'hardBreak') {
      result.push({ type: 'hardBreak' });
      lastKey = '';
      continue;
    }
    const value = cleanInlineText(node.text);
    if (value === '') continue;
    const marks = canonicalMarks(node.marks);
    const key = `m${JSON.stringify(marks)}`;
    const last = result.at(-1);
    if (last?.type === 'text' && key === lastKey) {
      last.text += value;
    } else {
      result.push(
        marks.length > 0 ? { type: 'text', text: value, marks } : { type: 'text', text: value },
      );
    }
    lastKey = key;
  }
  return result;
}

function withInline<T extends object>(
  node: T,
  content: InlineNode[],
): T & { content?: InlineNode[] } {
  return content.length > 0 ? { ...node, content } : node;
}

function canonicalBlock(node: BlockNode): BlockNode {
  switch (node.type) {
    case 'paragraph':
      return withInline({ type: 'paragraph' }, canonicalInline(node.content));
    case 'heading':
      return withInline(
        { type: 'heading', attrs: { level: node.attrs.level } },
        canonicalInline(node.content),
      );
    case 'bulletList':
      return { type: 'bulletList', content: node.content.map(canonicalItem) };
    case 'orderedList':
      return {
        type: 'orderedList',
        attrs: { start: node.attrs.start },
        content: node.content.map(canonicalItem),
      };
    case 'blockquote':
      return { type: 'blockquote', content: node.content.map(canonicalBlock) };
    case 'callout':
      return {
        type: 'callout',
        attrs: { variant: node.attrs.variant },
        content: node.content.map(canonicalBlock),
      };
    case 'codeBlock': {
      const code = (node.content ?? [])
        .map((part) => part.text)
        .join('')
        .replace(/\r\n?/g, '\n')
        .replace(/(?![\n\t])\p{Cc}/gu, '');
      const base = { type: 'codeBlock' as const, attrs: { language: node.attrs.language } };
      return code === ''
        ? base
        : { ...base, content: [{ type: 'text', text: normalizeDashes(code) }] };
    }
    case 'horizontalRule':
      return { type: 'horizontalRule' };
    case 'image':
      return {
        type: 'image',
        attrs: {
          mediaId: node.attrs.mediaId,
          alt: node.attrs.alt,
          caption: node.attrs.caption,
        },
      };
    case 'ctaButton':
      return { type: 'ctaButton', attrs: node.attrs };
  }
}

function canonicalItem(item: ListItemNode): ListItemNode {
  return { type: 'listItem', content: item.content.map(canonicalBlock) };
}

export function canonicalizeDoc(doc: RichTextDoc): RichTextDoc {
  const content = doc.content.map(canonicalBlock);
  while (content.length > 0) {
    const last = content.at(-1);
    if (last?.type !== 'paragraph' || last.content !== undefined) break;
    content.pop();
  }
  return { type: 'doc', content };
}
