import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { faqInputSchema, slugSchema } from './schemas';

const EM_DASH = String.fromCharCode(0x2014);
const validSlug = fc
  .array(fc.stringMatching(/^[a-z0-9]{1,10}$/), { minLength: 1, maxLength: 5 })
  .map((parts) => parts.join('-'))
  .filter((slug) => slug.length >= 3);

describe('slugSchema', () => {
  it('properti: slug yang dibentuk dari segmen huruf kecil selalu diterima', () => {
    fc.assert(fc.property(validSlug, (slug) => slugSchema.safeParse(slug).success));
  });

  it('properti: slug dengan huruf kapital selalu ditolak', () => {
    fc.assert(
      fc.property(
        fc.stringMatching(/^[a-z0-9-]{0,5}[A-Z][a-z0-9-]{0,5}$/),
        (slug) => !slugSchema.safeParse(slug).success,
      ),
    );
  });

  it('menolak spasi dan tanda hubung ganda atau di tepi', () => {
    for (const slug of ['ada spasi', '-awal', 'akhir-', 'ganda--tanda']) {
      expect(slugSchema.safeParse(slug).success).toBe(false);
    }
  });
});

describe('faqInputSchema', () => {
  const base = {
    slug: 'biaya-website',
    question: 'Berapa biayanya?',
    answer: 'Jawaban yang cukup panjang.',
  };

  it('memberi bawaan draft dan urutan nol', () => {
    const parsed = faqInputSchema.parse(base);
    expect(parsed.status).toBe('draft');
    expect(parsed.sortOrder).toBe(0);
    expect(parsed.serviceId).toBeNull();
  });

  it('menolak em dash pada teks', () => {
    const result = faqInputSchema.safeParse({ ...base, answer: `Jawaban ${EM_DASH} bermasalah.` });
    expect(result.success).toBe(false);
  });

  it('memangkas spasi tepi dan menolak teks terlalu pendek', () => {
    expect(faqInputSchema.parse({ ...base, question: '  Berapa biayanya?  ' }).question).toBe(
      'Berapa biayanya?',
    );
    expect(faqInputSchema.safeParse({ ...base, question: 'abc' }).success).toBe(false);
  });
});
