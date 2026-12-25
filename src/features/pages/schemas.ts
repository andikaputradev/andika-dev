import { z } from 'zod';
import { requireThat, type PublishIssue } from '@/features/content/issues';
import { richTextSchema } from '@/features/content/rich-text/schema';
import { emptyDoc } from '@/features/content/rich-text/types';
import { emptySeo, seoShape } from '@/features/content/seo-input';
import { isReservedRootSlug } from '@/lib/routes';
import { slugField, text } from '@/lib/validation';
import { pageKinds } from './model';

export const pageInputSchema = z.object({
  title: text(3, 160),
  slug: slugField.refine((slug) => !isReservedRootSlug(slug), 'alamat ini dipakai halaman bawaan'),
  kind: z.enum(pageKinds),
  body: richTextSchema('full'),
  ...seoShape,
});

export type PageInput = z.output<typeof pageInputSchema>;

export const emptyPage: PageInput = {
  title: '',
  slug: '',
  kind: 'other',
  body: emptyDoc,
  ...emptySeo,
};

export function pageGate(input: PageInput): PublishIssue[] {
  return requireThat(input.body.content.length > 0, 'isi', 'body', 'Isi halaman masih kosong.');
}
