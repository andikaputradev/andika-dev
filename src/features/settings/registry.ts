import { z } from 'zod';
import { serviceCategories } from '@/features/content/entities';
import { normalizeWhatsApp } from '@/features/leads/model';
import { SLUG_PATTERN } from '@/lib/slug';
import { isHttpsUrl, optionalId, optionalText, text } from '@/lib/validation';
import { socialHosts } from './model';

export function isSocialUrl(value: string): boolean {
  if (!isHttpsUrl(value)) return false;
  const url = new URL(value);
  const host = url.hostname.replace(/^www\./, '');
  return url.port === '' && (socialHosts as readonly string[]).includes(host);
}

const whatsappField = z.string().transform((value, ctx) => {
  const normalized = normalizeWhatsApp(value);
  if (normalized === null) {
    ctx.addIssue({ code: 'custom', message: 'nomor WhatsApp Indonesia tidak valid' });
    return z.NEVER;
  }
  return normalized;
});

export const settingSchemas = {
  brand: z.object({
    name: text(2, 80),
    owner: text(2, 120),
    tagline: optionalText(160),
    logo: z.string().regex(/^\/brand\/[a-z0-9.-]+$/, 'logo harus berkas pada /brand'),
  }),
  contact: z.object({
    whatsapp: whatsappField,
    email: z.string().trim().pipe(z.email('email tidak valid')),
    domicile: text(2, 160),
    serviceArea: text(2, 200),
    address: optionalText(300),
  }),
  social: z.object({
    links: z
      .array(
        z.object({
          label: text(2, 40),
          url: z
            .string()
            .trim()
            .refine(isSocialUrl, `hanya https pada ${socialHosts.join(', ')}`),
        }),
      )
      .max(10, 'maksimal 10 tautan'),
  }),
  whatsapp_templates: z
    .object({
      items: z
        .array(
          z.object({
            key: z
              .string()
              .trim()
              .min(2, 'minimal 2 karakter')
              .max(40, 'maksimal 40 karakter')
              .regex(SLUG_PATTERN, 'hanya huruf kecil, angka, dan tanda hubung'),
            label: text(2, 60),
            serviceCategory: z.enum(serviceCategories).nullable(),
            message: text(5, 500),
          }),
        )
        .max(20, 'maksimal 20 templat'),
    })
    .superRefine(({ items }, ctx) => {
      const seen = new Set<string>();
      items.forEach((item, index) => {
        if (seen.has(item.key)) {
          ctx.addIssue({
            code: 'custom',
            path: ['items', index, 'key'],
            message: 'kunci sudah dipakai templat lain',
          });
        }
        seen.add(item.key);
      });
    }),
  seo_defaults: z.object({
    titleSuffix: optionalText(60),
    description: optionalText(320),
    ogMediaId: optionalId,
  }),
} as const;

export type SettingKey = keyof typeof settingSchemas;
export type SettingValues = { [Key in SettingKey]: z.output<(typeof settingSchemas)[Key]> };

export const settingKeys = Object.keys(settingSchemas) as SettingKey[];

export const settingDefaults: SettingValues = {
  brand: {
    name: 'Andika Putra Dev',
    owner: 'Wahyu Andika Putra',
    tagline: null,
    logo: '/brand/logo-ap.svg',
  },
  contact: {
    whatsapp: '6287730139582',
    email: 'wahyuandikaputra.co.id@gmail.com',
    domicile: 'Wonosobo, Jawa Tengah',
    serviceArea: 'Seluruh Indonesia (daring)',
    address: null,
  },
  social: { links: [] },
  whatsapp_templates: {
    items: [
      {
        key: 'umum',
        label: 'Pertanyaan umum',
        serviceCategory: null,
        message: 'Halo, saya ingin bertanya tentang layanan Andika Putra Dev.',
      },
    ],
  },
  seo_defaults: { titleSuffix: null, description: null, ogMediaId: null },
};

export function readSetting<Key extends SettingKey>(key: Key, stored: unknown): SettingValues[Key] {
  const base = settingDefaults[key];
  if (typeof stored !== 'object' || stored === null) return base;
  const parsed = settingSchemas[key].safeParse({ ...base, ...stored });
  return parsed.success ? (parsed.data as SettingValues[Key]) : base;
}
