import fc from 'fast-check';
import {
  calloutVariants,
  codeLanguages,
  type BlockNode,
  type InlineNode,
  type Mark,
} from './types';
import { xssPayloads } from './xss-corpus.fixture';

const textValue = fc.oneof(
  { weight: 4, arbitrary: fc.string({ unit: 'grapheme', minLength: 1, maxLength: 30 }) },
  { weight: 1, arbitrary: fc.constantFrom(...xssPayloads) },
);

export const safeHref = fc.constantFrom(
  '/jasa',
  '/blog/cara-memilih-domain?utm=1#tips',
  'https://contoh.test/a?b=c',
  'mailto:halo@contoh.test',
  'tel:+6281234567890',
  '#bagian-1',
);

const mark: fc.Arbitrary<Mark> = fc.oneof(
  fc.constantFrom<Mark>({ type: 'bold' }, { type: 'italic' }, { type: 'strike' }, { type: 'code' }),
  safeHref.map((href): Mark => ({ type: 'link', attrs: { href } })),
);

const inline: fc.Arbitrary<InlineNode> = fc.oneof(
  { weight: 5, arbitrary: fc.record({ type: fc.constant('text' as const), text: textValue }) },
  {
    weight: 3,
    arbitrary: fc.record({
      type: fc.constant('text' as const),
      text: textValue,
      marks: fc.array(mark, { maxLength: 4 }),
    }),
  },
  { weight: 1, arbitrary: fc.constant<InlineNode>({ type: 'hardBreak' }) },
);

const inlineContent = fc.array(inline, { minLength: 1, maxLength: 4 });

const leaf: fc.Arbitrary<BlockNode> = fc.oneof(
  fc.record({ type: fc.constant('paragraph' as const), content: inlineContent }),
  fc.record({
    type: fc.constant('heading' as const),
    attrs: fc.record({ level: fc.constantFrom(2 as const, 3 as const, 4 as const) }),
    content: inlineContent,
  }),
  fc.record({
    type: fc.constant('codeBlock' as const),
    attrs: fc.record({ language: fc.constantFrom(...codeLanguages) }),
    content: textValue.map((text) => [{ type: 'text' as const, text }]),
  }),
  fc.constant<BlockNode>({ type: 'horizontalRule' }),
  fc.record({
    type: fc.constant('image' as const),
    attrs: fc.record({ mediaId: fc.uuid(), alt: textValue, caption: fc.option(textValue) }),
  }),
  fc.constantFrom<BlockNode>(
    {
      type: 'ctaButton',
      attrs: { label: 'Lihat harga', target: 'internal', href: '/harga', preset: null },
    },
    {
      type: 'ctaButton',
      attrs: { label: 'Tanya lewat WhatsApp', target: 'whatsapp', href: null, preset: 'umum' },
    },
  ),
);

function blockAt(depth: number): fc.Arbitrary<BlockNode> {
  if (depth === 0) return leaf;
  const content = fc.array(blockAt(depth - 1), { minLength: 1, maxLength: 3 });
  const items = fc.array(
    content.map((nodes) => ({ type: 'listItem' as const, content: nodes })),
    {
      minLength: 1,
      maxLength: 3,
    },
  );
  return fc.oneof(
    { weight: 4, arbitrary: leaf },
    {
      weight: 1,
      arbitrary: fc.record({ type: fc.constant('bulletList' as const), content: items }),
    },
    {
      weight: 1,
      arbitrary: fc.record({
        type: fc.constant('orderedList' as const),
        attrs: fc.record({ start: fc.integer({ min: 1, max: 99 }) }),
        content: items,
      }),
    },
    { weight: 1, arbitrary: fc.record({ type: fc.constant('blockquote' as const), content }) },
    {
      weight: 1,
      arbitrary: fc.record({
        type: fc.constant('callout' as const),
        attrs: fc.record({ variant: fc.constantFrom(...calloutVariants) }),
        content,
      }),
    },
  );
}

export const richTextDoc = fc.record({
  type: fc.constant('doc' as const),
  content: fc.array(blockAt(2), { maxLength: 6 }),
});
