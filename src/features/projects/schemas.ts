import { z } from 'zod';
import { serviceCategories } from '@/features/content/entities';
import { requireThat, type PublishIssue } from '@/features/content/issues';
import { emptySeo, seoShape } from '@/features/content/seo-input';
import {
  optionalDate,
  optionalHttpsUrl,
  optionalId,
  optionalText,
  slugField,
  sortOrderField,
  text,
} from '@/lib/validation';
import { ownershipTypes, publicationPermissions } from './model';

export const projectInputSchema = z
  .object({
    title: text(3, 120),
    slug: slugField,
    categoryLabel: text(2, 80),
    serviceCategory: z.enum(serviceCategories),
    summary: text(0, 600),
    problem: text(0, 3000),
    solution: text(0, 3000),
    results: z
      .array(
        z.object({
          label: text(2, 120),
          value: text(1, 80),
          sourceNote: text(0, 300),
        }),
      )
      .max(8, 'maksimal 8 hasil'),
    techStack: z.array(text(1, 40)).max(20, 'maksimal 20 teknologi'),
    sourceUrl: optionalHttpsUrl,
    liveUrl: optionalHttpsUrl,
    serviceId: optionalId,
    coverMediaId: optionalId,
    gallery: z.array(z.uuid()).max(20, 'maksimal 20 gambar'),
    clientName: optionalText(120),
    clientDisplayConsent: z.boolean(),
    clientConsentDate: optionalDate,
    clientConsentNote: optionalText(500),
    ownershipType: z.enum(ownershipTypes),
    publicationPermission: z.enum(publicationPermissions),
    permissionDate: optionalDate,
    permissionNote: optionalText(500),
    sortOrder: sortOrderField,
    ...seoShape,
  })
  .superRefine((value, ctx) => {
    if (new Set(value.gallery).size !== value.gallery.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['gallery'],
        message: 'gambar galeri tidak boleh ganda',
      });
    }
    if (value.clientDisplayConsent) {
      if (value.clientName === null) {
        ctx.addIssue({ code: 'custom', path: ['clientName'], message: 'isi nama klien' });
      }
      if (value.clientConsentDate === null) {
        ctx.addIssue({ code: 'custom', path: ['clientConsentDate'], message: 'isi tanggal izin' });
      }
      if (value.clientConsentNote === null) {
        ctx.addIssue({
          code: 'custom',
          path: ['clientConsentNote'],
          message: 'catat bentuk dan cakupan izin',
        });
      }
    }
  });

export type ProjectInput = z.output<typeof projectInputSchema>;

export const emptyProject: ProjectInput = {
  title: '',
  slug: '',
  categoryLabel: '',
  serviceCategory: 'website',
  summary: '',
  problem: '',
  solution: '',
  results: [],
  techStack: [],
  sourceUrl: null,
  liveUrl: null,
  serviceId: null,
  coverMediaId: null,
  gallery: [],
  clientName: null,
  clientDisplayConsent: false,
  clientConsentDate: null,
  clientConsentNote: null,
  ownershipType: 'unknown',
  publicationPermission: 'none',
  permissionDate: null,
  permissionNote: null,
  sortOrder: 0,
  ...emptySeo,
};

const ANONYMOUS_CLIENT = 'Klien tidak disebutkan';
const OWN_PRODUCT = 'Demo atau produk sendiri, bukan proyek klien';

export function publicClientName(
  project: Pick<ProjectInput, 'clientName' | 'clientDisplayConsent' | 'ownershipType'>,
): string {
  if (project.ownershipType === 'own') return OWN_PRODUCT;
  return project.clientDisplayConsent && project.clientName !== null
    ? project.clientName
    : ANONYMOUS_CLIENT;
}

export function projectGate(input: ProjectInput): PublishIssue[] {
  return [
    ...requireThat(input.coverMediaId !== null, 'sampul', 'coverMediaId', 'Pilih gambar sampul.'),
    ...requireThat(
      input.gallery.length > 0,
      'galeri',
      'gallery',
      'Tambahkan minimal satu gambar galeri.',
    ),
    ...requireThat(
      input.summary.length >= 100,
      'ringkasan',
      'summary',
      'Ringkasan minimal 100 karakter.',
    ),
    ...input.results.flatMap((result, index) =>
      requireThat(
        !/\d/.test(result.value) || result.sourceNote !== '',
        'sumber-hasil',
        `results.${index}.sourceNote`,
        `Hasil "${result.label}" memuat angka tanpa catatan sumber.`,
      ),
    ),
    ...requireThat(
      input.publicationPermission !== 'none' && input.permissionDate !== null,
      'izin',
      'publicationPermission',
      'Catat izin publikasi dan tanggalnya.',
    ),
    ...requireThat(
      input.ownershipType !== 'unknown',
      'kepemilikan',
      'ownershipType',
      'Nyatakan apakah ini proyek klien atau produk sendiri.',
    ),
  ];
}
