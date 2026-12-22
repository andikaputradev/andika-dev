import { z } from 'zod';
import { ALT_MAX } from '@/lib/media/limits';
import { cleanPlainText } from '@/lib/validation';
import { canonicalizeDoc } from './canonical';
import { isInternalPath, isSafeHref } from './links';
import {
  calloutVariants,
  codeLanguages,
  type BlockNode,
  type InlineNode,
  type ListItemNode,
  type Mark,
  type RichTextDoc,
} from './types';

export const richTextLimits = { maxDepth: 12, maxNodes: 5000, maxText: 200_000 } as const;

export type RichTextProfile = 'full' | 'limited';

const linkMark = z.object({
  type: z.literal('link'),
  attrs: z.object({ href: z.string().refine(isSafeHref, 'tautan tidak diizinkan') }),
});

const markSchema: z.ZodType<Mark> = z.discriminatedUnion('type', [
  z.object({ type: z.literal('bold') }),
  z.object({ type: z.literal('italic') }),
  z.object({ type: z.literal('strike') }),
  z.object({ type: z.literal('code') }),
  linkMark,
]);

function inlineSchemaFor(marks: z.ZodType<Mark>): z.ZodType<InlineNode> {
  return z.discriminatedUnion('type', [
    z.object({ type: z.literal('text'), text: z.string(), marks: z.array(marks).optional() }),
    z.object({ type: z.literal('hardBreak') }),
  ]);
}

const inlineSchemas: Record<RichTextProfile, z.ZodType<InlineNode>> = {
  full: inlineSchemaFor(markSchema),
  limited: inlineSchemaFor(linkMark),
};

const languageSchema = z
  .string()
  .nullish()
  .transform((value) => codeLanguages.find((language) => language === value) ?? 'text');

const ctaAttrs = z.union([
  z.object({
    label: z.string().transform(cleanPlainText).pipe(z.string().min(2).max(60)),
    target: z.literal('internal'),
    href: z.string().refine(isInternalPath, 'tombol hanya menerima path internal'),
    preset: z
      .null()
      .optional()
      .transform(() => null),
  }),
  z.object({
    label: z.string().transform(cleanPlainText).pipe(z.string().min(2).max(60)),
    target: z.literal('whatsapp'),
    href: z
      .null()
      .optional()
      .transform(() => null),
    preset: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  }),
]);

function blockSchemaFor(profile: RichTextProfile): z.ZodType<BlockNode> {
  const block: z.ZodType<BlockNode> = z.lazy(() => union);
  const inlineSchema = inlineSchemas[profile];
  const paragraphSchema = z.object({
    type: z.literal('paragraph'),
    content: z.array(inlineSchema).optional(),
  });
  const listItem: z.ZodType<ListItemNode> = z.object({
    type: z.literal('listItem'),
    content: z.array(block).min(1),
  });
  const bulletList = z.object({
    type: z.literal('bulletList'),
    content: z.array(listItem).min(1),
  });
  const orderedList = z.object({
    type: z.literal('orderedList'),
    attrs: z.object({ start: z.number().int().min(1).max(9999).default(1) }).default({ start: 1 }),
    content: z.array(listItem).min(1),
  });
  const union: z.ZodType<BlockNode> =
    profile === 'limited'
      ? z.discriminatedUnion('type', [paragraphSchema, bulletList, orderedList])
      : z.discriminatedUnion('type', [
          paragraphSchema,
          bulletList,
          orderedList,
          z.object({
            type: z.literal('heading'),
            attrs: z.object({ level: z.union([z.literal(2), z.literal(3), z.literal(4)]) }),
            content: z.array(inlineSchema).optional(),
          }),
          z.object({ type: z.literal('blockquote'), content: z.array(block).min(1) }),
          z.object({
            type: z.literal('codeBlock'),
            attrs: z.object({ language: languageSchema }).default({ language: 'text' }),
            content: z.array(z.object({ type: z.literal('text'), text: z.string() })).optional(),
          }),
          z.object({ type: z.literal('horizontalRule') }),
          z.object({
            type: z.literal('image'),
            attrs: z.object({
              mediaId: z.uuid(),
              alt: z.string().transform(cleanPlainText).pipe(z.string().max(ALT_MAX)),
              caption: z
                .string()
                .nullish()
                .transform((value) => (value == null ? null : cleanPlainText(value) || null))
                .pipe(z.string().max(300).nullable()),
            }),
          }),
          z.object({
            type: z.literal('callout'),
            attrs: z.object({ variant: z.enum(calloutVariants) }),
            content: z.array(block).min(1),
          }),
          z.object({ type: z.literal('ctaButton'), attrs: ctaAttrs }),
        ]);
  return union;
}

const docSchemas: Record<RichTextProfile, z.ZodType<RichTextDoc>> = {
  full: z.object({ type: z.literal('doc'), content: z.array(blockSchemaFor('full')).default([]) }),
  limited: z.object({
    type: z.literal('doc'),
    content: z.array(blockSchemaFor('limited')).default([]),
  }),
};

export function measureRichText(input: unknown): string | null {
  const stack: { node: unknown; depth: number }[] = [{ node: input, depth: 0 }];
  let nodes = 0;
  let textLength = 0;
  for (let entry = stack.pop(); entry !== undefined; entry = stack.pop()) {
    const { node, depth } = entry;
    if (typeof node !== 'object' || node === null) return 'struktur isi tidak dikenali';
    nodes += 1;
    if (depth > richTextLimits.maxDepth) return 'isi terlalu bertingkat';
    if (nodes > richTextLimits.maxNodes) return 'isi memuat terlalu banyak bagian';
    const { text, content } = node as { text?: unknown; content?: unknown };
    if (typeof text === 'string') {
      textLength += text.length;
      if (textLength > richTextLimits.maxText) return 'isi terlalu panjang';
    }
    if (content !== undefined) {
      if (!Array.isArray(content)) return 'struktur isi tidak dikenali';
      if (content.length > richTextLimits.maxNodes) return 'isi memuat terlalu banyak bagian';
      for (const child of content) stack.push({ node: child, depth: depth + 1 });
    }
  }
  return null;
}

export function richTextSchema(profile: RichTextProfile) {
  return z.unknown().transform((input, ctx): RichTextDoc => {
    const problem = measureRichText(input);
    if (problem !== null) {
      ctx.addIssue({ code: 'custom', message: problem });
      return z.NEVER;
    }
    const parsed = docSchemas[profile].safeParse(input);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const where = issue === undefined ? '' : ` pada bagian ${issue.path.join('.')}`;
      ctx.addIssue({
        code: 'custom',
        message: `isi memuat bagian yang tidak diizinkan${where}`,
      });
      return z.NEVER;
    }
    return canonicalizeDoc(parsed.data);
  });
}
