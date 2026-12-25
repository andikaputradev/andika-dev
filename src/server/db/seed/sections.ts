import type { BlockNode, InlineNode, RichTextDoc } from '@/features/content/rich-text/types';

export interface Section {
  title: string;
  text?: string;
  items?: readonly (string | readonly InlineNode[])[];
}

export function linked(before: string, label: string, href: string, after = ''): InlineNode[] {
  return [
    ...(before === '' ? [] : [{ type: 'text' as const, text: before }]),
    { type: 'text', text: label, marks: [{ type: 'link', attrs: { href } }] },
    ...(after === '' ? [] : [{ type: 'text' as const, text: after }]),
  ];
}

const paragraph = (content: string | readonly InlineNode[]): BlockNode => ({
  type: 'paragraph',
  content: typeof content === 'string' ? [{ type: 'text', text: content }] : [...content],
});

export function pageBody(intro: string, sections: readonly Section[]): RichTextDoc {
  const blocks = sections.flatMap<BlockNode>(({ title, text, items }) => [
    { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: title }] },
    ...(text === undefined ? [] : [paragraph(text)]),
    ...(items === undefined
      ? []
      : [
          {
            type: 'bulletList' as const,
            content: items.map((item) => ({
              type: 'listItem' as const,
              content: [paragraph(item)],
            })),
          },
        ]),
  ]);
  return { type: 'doc', content: [paragraph(intro), ...blocks] };
}
