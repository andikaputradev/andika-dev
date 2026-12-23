import { z } from 'zod';
import { requireThat, type PublishIssue } from '@/features/content/issues';
import { deriveContent } from '@/features/content/rich-text/derive';
import { richTextSchema } from '@/features/content/rich-text/schema';
import { emptyDoc } from '@/features/content/rich-text/types';
import { characterCount, optionalId, slugField, sortOrderField, text } from '@/lib/validation';

export const faqInputSchema = z
  .object({
    question: text(5, 300),
    slug: slugField,
    answer: richTextSchema('limited'),
    groupLabel: text(2, 60),
    serviceId: optionalId,
    sortOrder: sortOrderField,
  })
  .superRefine((value, ctx) => {
    const length = characterCount(deriveContent(value.answer).plainText);
    if (length < 10 || length > 4000) {
      ctx.addIssue({
        code: 'custom',
        path: ['answer'],
        message: 'jawaban harus 10 sampai 4000 karakter',
      });
    }
  });

export type FaqInput = z.output<typeof faqInputSchema>;

export const emptyFaq: FaqInput = {
  question: '',
  slug: '',
  answer: emptyDoc,
  groupLabel: 'Umum',
  serviceId: null,
  sortOrder: 0,
};

export function faqGate(input: FaqInput): PublishIssue[] {
  return requireThat(
    input.question.endsWith('?'),
    'pertanyaan',
    'question',
    'Akhiri pertanyaan dengan tanda tanya.',
  );
}
