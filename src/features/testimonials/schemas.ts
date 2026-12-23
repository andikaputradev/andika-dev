import { z } from 'zod';
import { requireThat, type PublishIssue } from '@/features/content/issues';
import { optionalDate, optionalId, optionalText, sortOrderField, text } from '@/lib/validation';
import { consentStatuses, testimonialSources } from './model';

export const testimonialInputSchema = z
  .object({
    authorName: text(2, 120),
    authorRole: optionalText(120),
    authorOrganization: optionalText(120),
    quote: text(10, 1200),
    rating: z.number().int().min(1, 'minimal 1').max(5, 'maksimal 5').nullable(),
    sourceKind: z.enum(testimonialSources),
    evidenceRef: optionalText(300),
    evidenceMediaId: optionalId,
    redactionConfirmed: z.boolean(),
    projectId: optionalId,
    consentStatus: z.enum(consentStatuses),
    consentDate: optionalDate,
    consentScope: optionalText(300),
    consentNote: optionalText(1000),
    editNote: optionalText(500),
    sortOrder: sortOrderField,
  })
  .superRefine((value, ctx) => {
    if (value.evidenceMediaId !== null && !value.redactionConfirmed) {
      ctx.addIssue({
        code: 'custom',
        path: ['redactionConfirmed'],
        message: 'konfirmasi bahwa bukti sudah diredaksi',
      });
    }
  });

export type TestimonialInput = z.output<typeof testimonialInputSchema>;

export const emptyTestimonial: TestimonialInput = {
  authorName: '',
  authorRole: null,
  authorOrganization: null,
  quote: '',
  rating: null,
  sourceKind: 'form',
  evidenceRef: null,
  evidenceMediaId: null,
  redactionConfirmed: false,
  projectId: null,
  consentStatus: 'none',
  consentDate: null,
  consentScope: null,
  consentNote: null,
  editNote: null,
  sortOrder: 0,
};

export function quoteEditProblems(
  before: TestimonialInput,
  after: TestimonialInput,
): Record<string, string[]> {
  const settled = before.consentStatus !== 'granted' || before.quote === after.quote;
  if (settled || (after.editNote !== null && after.editNote !== before.editNote)) return {};
  return {
    editNote: ['jelaskan perbaikan ejaan pada kutipan yang sudah disetujui'],
  };
}

export function testimonialGate(input: TestimonialInput): PublishIssue[] {
  return [
    ...requireThat(
      input.consentStatus === 'granted',
      'persetujuan',
      'consentStatus',
      'Testimoni hanya terbit setelah pemberi testimoni setuju.',
    ),
    ...requireThat(
      input.consentDate !== null,
      'tanggal-persetujuan',
      'consentDate',
      'Isi tanggal persetujuan.',
    ),
    ...requireThat(
      input.consentNote !== null,
      'catatan-persetujuan',
      'consentNote',
      'Catat bentuk persetujuan.',
    ),
    ...requireThat(
      input.evidenceRef !== null,
      'bukti',
      'evidenceRef',
      'Isi rujukan arsip bukti asli.',
    ),
    ...requireThat(
      input.sourceKind !== 'chat_screenshot' || input.redactionConfirmed,
      'redaksi',
      'redactionConfirmed',
      'Selesaikan daftar periksa redaksi tangkapan layar.',
    ),
  ];
}
