import { emptyArticle } from '../../src/features/articles/schemas';
import { docFromText } from '../../src/features/content/rich-text/transform';
import { emptyProject } from '../../src/features/projects/schemas';
import { emptyPackage } from '../../src/features/services/empty-package';
import { emptyService } from '../../src/features/services/schemas';
import { emptyTestimonial } from '../../src/features/testimonials/schemas';
import type { ContentEntity } from '../../src/lib/routes';
import { owner, uploadImage, type TestApp } from './app';

export const seo = {
  seoTitle: 'Jasa Pembuatan Website Profesional di Jawa Tengah',
  seoDescription: 'Pembuatan website untuk usaha kecil dan menengah.',
};

export function saveContent(
  app: TestApp,
  entity: ContentEntity,
  input: unknown,
  kind: 'save' | 'publish' = 'publish',
): Promise<{ id: string; version: number }> {
  return app.services.content.save(owner, {
    entity,
    id: null,
    version: null,
    input,
    intent: { kind },
  });
}

const packageInput = (name: string, patch: object = {}) => ({
  ...emptyPackage(),
  name,
  slug: name.toLowerCase().replaceAll(' ', '-'),
  audience: 'Usaha yang baru mulai',
  outcome: 'Satu halaman siap promosi',
  priceMinIdr: 750_000,
  ...patch,
});

export const serviceInput = (patch: object = {}) => ({
  ...emptyService,
  ...seo,
  name: 'Pembuatan Website',
  slug: 'pembuatan-website',
  summary: 'Website cepat dan mudah dikelola untuk usaha kecil.',
  body: docFromText('Isi layanan.'),
  packages: [packageInput('Landing'), packageInput('Lama', { active: false })],
  ...patch,
});

export async function articleInput(app: TestApp, patch: object = {}) {
  const cover = await uploadImage(app);
  const category = await app.services.taxonomy.saveCategory(owner, null, {
    name: `Panduan ${cover.id.slice(-8)}`,
    slug: `panduan-${cover.id.slice(-8)}`,
    description: null,
  });
  return {
    ...emptyArticle,
    ...seo,
    seoTitle: `Judul ${cover.id.slice(0, 8)}`,
    title: 'Cara Memilih Domain',
    slug: 'cara-memilih-domain',
    excerpt: 'Panduan singkat memilih nama domain.',
    body: {
      type: 'doc',
      content: [
        { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Awal' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'Domain mudah diingat.' }] },
        { type: 'image', attrs: { mediaId: cover.id, alt: 'Contoh', caption: null } },
      ],
    },
    coverMediaId: cover.id,
    categoryId: category.id,
    ...patch,
  };
}

export async function projectInput(app: TestApp, slug: string, patch: object = {}) {
  const cover = await uploadImage(app);
  return {
    ...emptyProject,
    ...seo,
    title: `Proyek ${slug}`,
    slug,
    seoTitle: `Contoh pekerjaan ${slug}`,
    categoryLabel: 'Website usaha',
    summary: 'Ringkasan proyek uji. '.repeat(6).trim(),
    problem: 'Pesanan datang lewat banyak pesan terpisah.',
    solution: 'Satu katalog dengan tombol pesan.',
    results: [{ label: 'Waktu muat', value: '2 detik', sourceNote: 'Lighthouse 1 Desember 2026' }],
    techStack: ['Next.js'],
    coverMediaId: cover.id,
    gallery: [cover.id],
    ownershipType: 'client',
    publicationPermission: 'client_written',
    permissionDate: '2026-11-01',
    permissionNote: 'Surel 1 November',
    ...patch,
  };
}

export const testimonialInput = (authorName: string, patch: object = {}) => ({
  ...emptyTestimonial,
  authorName,
  quote: 'Halaman kami selesai sesuai jadwal.',
  sourceKind: 'form',
  evidenceRef: 'arsip/uji-001',
  consentStatus: 'granted',
  consentDate: '2026-11-01',
  consentScope: 'Nama dan kutipan',
  consentNote: 'Formulir persetujuan',
  ...patch,
});
