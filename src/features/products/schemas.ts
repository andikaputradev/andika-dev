import { z } from 'zod';
import { requireThat, type PublishIssue } from '@/features/content/issues';
import { richTextSchema } from '@/features/content/rich-text/schema';
import { emptyDoc } from '@/features/content/rich-text/types';
import { emptySeo, seoShape } from '@/features/content/seo-input';
import { optionalText, rupiahField, slugField, sortOrderField, text } from '@/lib/validation';

export const productInputSchema = z.object({
  name: text(3, 120),
  slug: slugField,
  summary: text(0, 300),
  body: richTextSchema('full'),
  priceIdr: rupiahField.nullable(),
  deliveryNote: optionalText(300),
  sortOrder: sortOrderField,
  ...seoShape,
});

export type ProductInput = z.output<typeof productInputSchema>;

export const emptyProduct: ProductInput = {
  name: '',
  slug: '',
  summary: '',
  body: emptyDoc,
  priceIdr: null,
  deliveryNote: null,
  sortOrder: 0,
  ...emptySeo,
};

export function productGate(input: ProductInput): PublishIssue[] {
  return [
    ...requireThat(
      input.summary.length >= 20,
      'ringkasan',
      'summary',
      'Ringkasan minimal 20 karakter.',
    ),
    ...requireThat(input.body.content.length > 0, 'isi', 'body', 'Isi produk masih kosong.'),
  ];
}
