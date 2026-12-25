import { describe, expect, it } from 'vitest';
import { emptyArticle, uniqueTags } from '@/features/articles/schemas';
import { emptyFaq } from '@/features/faq/schemas';
import { emptyPage, pageInputSchema } from '@/features/pages/schemas';
import { emptyProduct } from '@/features/products/schemas';
import {
  emptyProject,
  projectGate,
  projectInputSchema,
  publicClientName,
} from '@/features/projects/schemas';
import { emptyService, serviceInputSchema } from '@/features/services/schemas';
import { emptyPackage } from '@/features/services/empty-package';
import { emptyTestimonial, testimonialInputSchema } from '@/features/testimonials/schemas';
import { contentEntities } from '@/lib/routes';
import { auditDiff, changedFields, sameValue } from './diff';
import { blockingIssues } from './issues';
import { mediaRefsOf, packagePriceChanges, ruleFor } from './rules';

const mediaId = '0b8f0f0e-9c3f-4a53-9a5e-0e7f7a1b2c3d';

const empties = {
  service: emptyService,
  product: emptyProduct,
  project: emptyProject,
  article: emptyArticle,
  testimonial: emptyTestimonial,
  faq: emptyFaq,
  page: emptyPage,
};

describe('halaman statis', () => {
  const page = { ...emptyPage, title: 'Tentang', slug: 'tentang' };

  it('menolak slug yang sudah dipakai rute bawaan', () => {
    expect(pageInputSchema.safeParse(page).success).toBe(true);
    for (const slug of ['jasa', 'harga', 'kontak', 'admin', 'api']) {
      const parsed = pageInputSchema.safeParse({ ...page, slug });
      expect(parsed.error?.issues[0]?.message).toBe('alamat ini dipakai halaman bawaan');
    }
  });
});

describe('gerbang terbit', () => {
  it.each(contentEntities)('menahan %s kosong', (entity) => {
    expect(blockingIssues(ruleFor(entity).gate(empties[entity])).length).toBeGreaterThan(0);
  });

  it('menahan proyek yang kepemilikannya belum dinyatakan', () => {
    const fieldsOf = (ownershipType: 'client' | 'own' | 'unknown') =>
      projectGate({ ...emptyProject, ownershipType }).map(({ field }) => field);
    expect(fieldsOf('unknown')).toContain('ownershipType');
    expect(fieldsOf('own')).not.toContain('ownershipType');
  });

  it('melepas isi teks kaya hanya bila entitas punya isi', () => {
    for (const entity of contentEntities) {
      const rule = ruleFor(entity);
      const empty = empties[entity];
      expect(rule.withBody(empty, { type: 'doc', content: [] })).toEqual(empty);
      expect(rule.title(empty)).toBe('');
    }
  });
});

describe('rujukan media', () => {
  it('mengumpulkan sampul, OG, galeri, dan gambar di dalam isi', () => {
    expect(
      mediaRefsOf('project', { ...emptyProject, coverMediaId: mediaId, gallery: [mediaId] }),
    ).toEqual([
      { field: 'coverMediaId', mediaId },
      { field: 'gallery', mediaId },
    ]);
    const body = {
      type: 'doc' as const,
      content: [{ type: 'image' as const, attrs: { mediaId, alt: 'a', caption: null } }],
    };
    expect(mediaRefsOf('article', { ...emptyArticle, body })).toEqual([{ field: 'body', mediaId }]);
  });
});

describe('harga paket', () => {
  it('mencatat perubahan harga saja', () => {
    const before = { ...emptyPackage(), slug: 'dasar', priceMinIdr: 1000 };
    expect(packagePriceChanges([before], [{ ...before, name: 'Baru' }])).toEqual([]);
    expect(packagePriceChanges([before], [{ ...before, priceMinIdr: 2000 }])).toEqual([
      { package: 'dasar', changes: { priceMinIdr: { from: 1000, to: 2000 } } },
    ]);
  });

  it('menolak rentang terbalik, dua unggulan, dan slug ganda', () => {
    const base = {
      ...emptyPackage(),
      name: 'Dasar',
      slug: 'dasar',
      audience: 'Usaha kecil',
      outcome: 'Situs siap pakai',
      priceMinIdr: 2000,
    };
    const parse = (packages: object[]) =>
      serviceInputSchema
        .safeParse({ ...emptyService, name: 'Layanan', slug: 'layanan', packages })
        .error?.issues.map((issue) => issue.path.join('.'));
    expect(parse([base])).toBeUndefined();
    expect(parse([{ ...base, priceMaxIdr: 1000 }])).toEqual(['packages.0.priceMaxIdr']);
    expect(parse([{ ...base, priceOnRequest: true }])).toEqual(['packages.0.priceMinIdr']);
    expect(parse([{ ...base, priceMinIdr: 10.5 }])).toEqual(['packages.0.priceMinIdr']);
    const featured = { ...base, isFeatured: true };
    expect(parse([featured, { ...featured, slug: 'lain' }])).toEqual(['packages']);
    expect(parse([base, base])).toEqual(['packages.1.slug']);
  });
});

describe('judul halaman layanan', () => {
  it('membaca versi lama yang belum punya judul halaman', () => {
    const { headline, ...older } = { ...emptyService, name: 'Layanan', slug: 'layanan' };
    expect(headline).toBeNull();
    expect(serviceInputSchema.parse(older).headline).toBeNull();
  });
});

describe('persetujuan', () => {
  it('menyembunyikan nama klien tanpa izin tampil', () => {
    const client = { clientName: 'PT Uji', ownershipType: 'client' as const };
    expect(publicClientName({ ...client, clientDisplayConsent: false })).toBe(
      'Klien tidak disebutkan',
    );
    expect(publicClientName({ ...client, clientDisplayConsent: true })).toBe('PT Uji');
    expect(publicClientName({ ...client, ownershipType: 'own', clientDisplayConsent: true })).toBe(
      'Demo atau produk sendiri, bukan proyek klien',
    );
    const parsed = projectInputSchema.safeParse({
      ...emptyProject,
      title: 'Proyek',
      slug: 'proyek',
      categoryLabel: 'Situs',
      clientDisplayConsent: true,
    });
    expect(parsed.error?.issues.map((issue) => issue.path[0])).toEqual([
      'clientName',
      'clientConsentDate',
      'clientConsentNote',
    ]);
  });

  it('meminta konfirmasi redaksi untuk bukti bergambar', () => {
    const parsed = testimonialInputSchema.safeParse({
      ...emptyTestimonial,
      authorName: 'Uji',
      quote: 'Teks uji yang cukup panjang.',
      evidenceMediaId: mediaId,
    });
    expect(parsed.error?.issues[0]?.path).toEqual(['redactionConfirmed']);
  });
});

describe('perbedaan', () => {
  it('membandingkan tanpa terpengaruh urutan kunci dan nilai undefined', () => {
    expect(sameValue({ a: 1, b: [1, { c: 2 }] }, { b: [1, { c: 2, d: undefined }], a: 1 })).toBe(
      true,
    );
    expect(sameValue([1, 2], [2, 1])).toBe(false);
    expect(changedFields({ a: 1 }, { a: 1, b: 2 })).toEqual([
      { field: 'b', before: undefined, after: 2 },
    ]);
  });

  it('tidak menyalin teks pribadi ke audit', () => {
    expect(
      auditDiff(
        { authorName: 'Budi', status: 'draft' },
        { authorName: 'Ani', status: 'published' },
      ),
    ).toEqual({ authorName: 'diubah', status: { from: 'draft', to: 'published' } });
  });
});

it('menyatukan tag dengan ejaan setara', () => {
  expect(uniqueTags([' Next.js ', 'next js', 'NEXT-JS', '???', 'SEO'])).toEqual(['next.js', 'seo']);
});
