import { z } from 'zod';
import { serviceCategories } from '@/features/content/entities';
import { requireThat, type PublishIssue } from '@/features/content/issues';
import { emptyDoc } from '@/features/content/rich-text/types';
import { richTextSchema } from '@/features/content/rich-text/schema';
import { emptySeo, seoShape } from '@/features/content/seo-input';
import { optionalText, rupiahField, slugField, sortOrderField, text } from '@/lib/validation';
import { priceUnits } from './model';

const packageInputSchema = z
  .object({
    id: z.uuid().nullable(),
    name: text(2, 80),
    slug: slugField,
    audience: text(3, 200),
    outcome: text(3, 300),
    features: z
      .array(z.object({ text: text(2, 160), included: z.boolean() }))
      .max(20, 'maksimal 20 butir'),
    durationText: optionalText(80),
    revisionCount: z.number().int().min(0, 'minimal 0').max(99, 'maksimal 99').nullable(),
    isFeatured: z.boolean(),
    priceMinIdr: rupiahField.nullable(),
    priceMaxIdr: rupiahField.nullable(),
    priceUnit: z.enum(priceUnits),
    priceOnRequest: z.boolean(),
    active: z.boolean(),
  })
  .superRefine((value, ctx) => {
    if (value.priceOnRequest && (value.priceMinIdr !== null || value.priceMaxIdr !== null)) {
      ctx.addIssue({
        code: 'custom',
        path: ['priceMinIdr'],
        message: 'kosongkan angka bila harga atas permintaan',
      });
    }
    if (!value.priceOnRequest && value.priceMinIdr === null && value.priceMaxIdr !== null) {
      ctx.addIssue({ code: 'custom', path: ['priceMinIdr'], message: 'isi harga minimum' });
    }
    if (
      value.priceMinIdr !== null &&
      value.priceMaxIdr !== null &&
      value.priceMaxIdr < value.priceMinIdr
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['priceMaxIdr'],
        message: 'harga maksimum lebih kecil daripada minimum',
      });
    }
  });

export type PackageInput = z.output<typeof packageInputSchema>;

export const serviceInputSchema = z
  .object({
    name: text(3, 80),
    headline: optionalText(110).default(null),
    slug: slugField,
    category: z.enum(serviceCategories),
    summary: text(0, 300),
    body: richTextSchema('full'),
    sortOrder: sortOrderField,
    packages: z.array(packageInputSchema).max(12, 'maksimal 12 paket'),
    ...seoShape,
  })
  .superRefine((value, ctx) => {
    const slugs = new Set<string>();
    value.packages.forEach((item, index) => {
      if (slugs.has(item.slug)) {
        ctx.addIssue({
          code: 'custom',
          path: ['packages', index, 'slug'],
          message: 'slug paket sudah dipakai pada layanan ini',
        });
      }
      slugs.add(item.slug);
    });
    if (value.packages.filter((item) => item.isFeatured).length > 1) {
      ctx.addIssue({
        code: 'custom',
        path: ['packages'],
        message: 'hanya satu paket yang boleh diunggulkan',
      });
    }
  });

export type ServiceInput = z.output<typeof serviceInputSchema>;

export const emptyService: ServiceInput = {
  name: '',
  headline: null,
  slug: '',
  category: 'website',
  summary: '',
  body: emptyDoc,
  sortOrder: 0,
  packages: [],
  ...emptySeo,
};

export function serviceGate(input: ServiceInput): PublishIssue[] {
  const active = input.packages.filter((item) => item.active);
  return [
    ...requireThat(
      input.summary.length >= 20,
      'ringkasan',
      'summary',
      'Ringkasan minimal 20 karakter.',
    ),
    ...requireThat(active.length > 0, 'paket', 'packages', 'Tambahkan minimal satu paket aktif.'),
    ...input.packages.flatMap((item, index) =>
      requireThat(
        !item.active || item.priceOnRequest || item.priceMinIdr !== null,
        'harga',
        `packages.${index}.priceMinIdr`,
        `Paket ${item.name}: isi harga atau pilih harga atas permintaan.`,
      ),
    ),
  ];
}
