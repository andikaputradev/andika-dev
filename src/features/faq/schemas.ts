import { z } from 'zod';
import { containsForbiddenDash } from '@/lib/typography';

export const slugSchema = z
  .string()
  .min(3, 'minimal 3 karakter')
  .max(80, 'maksimal 80 karakter')
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'hanya huruf kecil, angka, dan tanda hubung');

function plainText(min: number, max: number) {
  return z
    .string()
    .trim()
    .min(min, `minimal ${String(min)} karakter`)
    .max(max, `maksimal ${String(max)} karakter`)
    .refine((value) => !containsForbiddenDash(value), 'tidak boleh memuat em dash atau en dash');
}

const contentStatusSchema = z.enum(['draft', 'published', 'archived']);

export const faqInputSchema = z.object({
  slug: slugSchema,
  question: plainText(5, 300),
  answer: plainText(10, 4000),
  serviceId: z.uuid().nullable().default(null),
  sortOrder: z.number().int().min(0).max(10_000).default(0),
  status: contentStatusSchema.default('draft'),
});

export type FaqInput = z.infer<typeof faqInputSchema>;
