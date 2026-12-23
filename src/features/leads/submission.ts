import { z } from 'zod';
import type { ServiceCategory } from '@/features/content/entities';
import { SLUG_MAX, SLUG_PATTERN } from '@/lib/slug';
import { text } from '@/lib/validation';
import {
  leadChannels,
  leadLimits,
  needsPurpose,
  OTHER_NEED,
  type LeadField,
  type LeadFieldErrors,
  type LeadNeed,
} from './form-model';
import { normalizeWhatsApp } from './model';

const MAX_EMAIL = 254;
const SOURCE_PATTERN = /^[a-z0-9][a-z0-9 ._+-]{0,63}$/;

export interface LeadSubmission {
  name: string;
  whatsapp: string | null;
  email: string | null;
  serviceCategory: ServiceCategory | null;
  packageSlug: string | null;
  purposeStatement: string | null;
  message: string;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
}

export type RawSubmission = Readonly<Record<string, string>>;

const emptyMessages: LeadFieldErrors = {
  nama: 'tulis nama Anda',
  email: 'isi alamat email Anda',
  tujuan: 'tulis tujuan pemakaian kode dan pemiliknya',
  pesan: 'tulis pesan Anda',
};

const unused = z.string().transform(() => null);

const whatsappField = z.string().transform((value, ctx) => {
  const number = normalizeWhatsApp(value.trim());
  if (number === null) {
    ctx.addIssue({
      code: 'custom',
      message:
        value.trim() === ''
          ? 'isi nomor WhatsApp Anda'
          : 'isi nomor WhatsApp Indonesia, contoh 0812 3456 7890',
    });
    return z.NEVER;
  }
  return number;
});

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email('isi alamat email yang lengkap, contoh nama@contoh.com').max(MAX_EMAIL));

function packageField(need: LeadNeed | undefined) {
  return z
    .string()
    .transform((value) => (value === '' ? null : value))
    .refine(
      (value) => value === null || need?.packages.some(({ slug }) => slug === value) === true,
      'pilih paket dari daftar',
    );
}

export function sourceValue(value: string | undefined): string | null {
  const cleaned = value?.trim().toLowerCase() ?? '';
  return SOURCE_PATTERN.test(cleaned) ? cleaned : null;
}

export function parseSubmission(
  raw: RawSubmission,
  needs: readonly LeadNeed[],
): { ok: true; value: LeadSubmission } | { ok: false; fieldErrors: LeadFieldErrors } {
  const field = (name: string) => raw[name] ?? '';
  const need = needs.find(({ slug }) => slug === raw.kebutuhan);
  const byEmail = raw.saluran === 'email';
  const purposeWanted = needsPurpose(need?.category ?? null);
  const schema = z.object({
    nama: text(leadLimits.name.min, leadLimits.name.max),
    saluran: z.enum(leadChannels, 'pilih WhatsApp atau email'),
    whatsapp: byEmail ? unused : whatsappField,
    email: byEmail ? emailField : unused,
    kebutuhan: z
      .string()
      .refine((value) => value === OTHER_NEED || need !== undefined, 'pilih kebutuhan Anda'),
    paket: packageField(need),
    tujuan: purposeWanted ? text(leadLimits.purpose.min, leadLimits.purpose.max) : unused,
    pesan: text(leadLimits.message.min, leadLimits.message.max),
    persetujuan: z.literal('ya', 'centang persetujuan sebelum mengirim'),
  } satisfies Record<LeadField, z.ZodType>);
  const parsed = schema.safeParse(
    Object.fromEntries(Object.keys(schema.shape).map((name) => [name, field(name)])),
  );
  if (!parsed.success) {
    const fieldErrors: LeadFieldErrors = {};
    for (const issue of parsed.error.issues) {
      const name = issue.path[0] as LeadField;
      const empty = field(name).trim() === '' ? emptyMessages[name] : undefined;
      fieldErrors[name] ??= empty ?? issue.message;
    }
    return { ok: false, fieldErrors };
  }
  const { data } = parsed;
  return {
    ok: true,
    value: {
      name: data.nama,
      whatsapp: data.whatsapp,
      email: data.email,
      serviceCategory: need?.category ?? null,
      packageSlug: data.paket,
      purposeStatement: data.tujuan,
      message: data.pesan,
      utmSource: sourceValue(raw.utm_source),
      utmMedium: sourceValue(raw.utm_medium),
      utmCampaign: sourceValue(raw.utm_campaign),
    },
  };
}

export const needQuerySchema = z.object({
  layanan: z.string().max(SLUG_MAX).regex(SLUG_PATTERN).optional().catch(undefined),
  paket: z.string().max(SLUG_MAX).regex(SLUG_PATTERN).optional().catch(undefined),
});
