import { z } from 'zod';
import { serviceCategories } from '@/features/content/entities';
import { requireThat, type PublishIssue } from '@/features/content/issues';
import { richTextSchema } from '@/features/content/rich-text/schema';
import { emptyDoc } from '@/features/content/rich-text/types';
import { emptySeo, seoShape } from '@/features/content/seo-input';
import { slugify } from '@/lib/slug';
import { optionalId, optionalText, slugField, text } from '@/lib/validation';

export const articleTypes = ['artikel', 'pilar'] as const;

export function normalizeTag(value: string): string {
  return value.normalize('NFKC').replace(/\s+/g, ' ').trim().toLowerCase();
}

export function uniqueTags(values: readonly string[]): string[] {
  const seen = new Map<string, string>();
  for (const value of values) {
    const name = normalizeTag(value);
    const slug = slugify(name);
    if (slug !== '' && !seen.has(slug)) seen.set(slug, name);
  }
  return [...seen.values()];
}

export const articleInputSchema = z.object({
  title: text(3, 160),
  slug: slugField,
  type: z.enum(articleTypes),
  excerpt: text(0, 320),
  body: richTextSchema('full'),
  coverMediaId: optionalId,
  categoryId: optionalId,
  tags: z
    .array(z.string().max(40, 'maksimal 40 karakter'))
    .max(15, 'maksimal 15 tag')
    .transform(uniqueTags),
  cluster: z.enum(serviceCategories),
  primaryKeyword: text(0, 120),
  authorName: text(3, 120),
  ...seoShape,
});

export type ArticleInput = z.output<typeof articleInputSchema>;

export const emptyArticle: ArticleInput = {
  title: '',
  slug: '',
  type: 'artikel',
  excerpt: '',
  body: emptyDoc,
  coverMediaId: null,
  categoryId: null,
  tags: [],
  cluster: 'website',
  primaryKeyword: '',
  authorName: 'Wahyu Andika Putra',
  ...emptySeo,
};

export function articleGate(input: ArticleInput): PublishIssue[] {
  return [
    ...requireThat(input.coverMediaId !== null, 'sampul', 'coverMediaId', 'Pilih gambar sampul.'),
    ...requireThat(input.categoryId !== null, 'kategori', 'categoryId', 'Pilih satu kategori.'),
    ...requireThat(input.body.content.length > 0, 'isi', 'body', 'Isi artikel masih kosong.'),
  ];
}

export const categoryInputSchema = z.object({
  name: text(2, 60),
  slug: slugField,
  description: optionalText(300),
});
export type CategoryInput = z.output<typeof categoryInputSchema>;

export const tagInputSchema = z.object({
  name: z.string().transform(normalizeTag).pipe(z.string().min(2, 'minimal 2 karakter').max(40)),
});
