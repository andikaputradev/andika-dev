import { z } from 'zod';
import { SLUG_MAX, SLUG_PATTERN } from './slug';
import { normalizeDashes } from './typography';

const CONTROL_CHARACTERS = /(?![\n\t])\p{Cc}/gu;

export function cleanPlainText(value: string): string {
  return normalizeDashes(value.replace(/\r\n?/g, '\n').replace(CONTROL_CHARACTERS, '')).trim();
}

export function characterCount(value: string): number {
  return Array.from(value).length;
}

export function text(min: number, max: number) {
  return z
    .string()
    .transform(cleanPlainText)
    .pipe(
      z
        .string()
        .min(min, min === 1 ? 'wajib diisi' : `minimal ${min} karakter`)
        .max(max, `maksimal ${max} karakter`),
    );
}

export function optionalText(max: number) {
  return z
    .string()
    .nullable()
    .transform((value) => {
      const cleaned = value === null ? '' : cleanPlainText(value);
      return cleaned === '' ? null : cleaned;
    })
    .pipe(z.string().max(max, `maksimal ${max} karakter`).nullable());
}

export const slugField = z
  .string()
  .trim()
  .min(3, 'minimal 3 karakter')
  .max(SLUG_MAX, `maksimal ${SLUG_MAX} karakter`)
  .regex(SLUG_PATTERN, 'hanya huruf kecil, angka, dan tanda hubung');

export const optionalHttpsUrl = z
  .string()
  .nullable()
  .transform((value) => (value === null || value.trim() === '' ? null : value.trim()))
  .refine((value) => value === null || isHttpsUrl(value), 'harus berupa alamat https yang sah');

export function isHttpsUrl(value: string): boolean {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return url.protocol === 'https:' && url.username === '' && url.password === '';
}

export const optionalId = z.uuid('pilihan tidak valid').nullable();

export const sortOrderField = z
  .number('harus berupa angka')
  .int('harus bilangan bulat')
  .min(0, 'minimal 0')
  .max(10_000, 'maksimal 10000');

export const rupiahField = z
  .number('harus berupa angka')
  .int('harus rupiah bulat')
  .min(0, 'minimal 0')
  .max(2_000_000_000, 'terlalu besar');

export const optionalDate = z.iso
  .date('tanggal tidak valid')
  .nullable()
  .refine((value) => value === null || !Number.isNaN(Date.parse(value)), 'tanggal tidak valid');
