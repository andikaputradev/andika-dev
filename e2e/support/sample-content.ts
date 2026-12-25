import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { emptyArticle } from '../../src/features/articles/schemas';
import type { RichTextDoc } from '../../src/features/content/rich-text/types';
import { docFromText } from '../../src/features/content/rich-text/transform';
import { emptyFaq } from '../../src/features/faq/schemas';
import { emptyPage } from '../../src/features/pages/schemas';
import { emptyProduct } from '../../src/features/products/schemas';
import { emptyProject } from '../../src/features/projects/schemas';
import { emptyPackage } from '../../src/features/services/empty-package';
import { emptyService } from '../../src/features/services/schemas';
import { emptyTestimonial } from '../../src/features/testimonials/schemas';
import type { ContentEntity } from '../../src/lib/routes';
import type { DatabaseHandle } from '../../src/server/db/database';
import { addDays, siteDay } from '../../src/lib/time';
import { analyticsEventsDaily, webVitalsDaily } from '../../src/server/db/schema';
import { leads } from '../../src/server/db/schema/leads';
import { createTestApp, owner, uploadImage } from '../../tests/integration/app';
import { pngFile } from './image';
import { sampleFile, type SampleIds } from './samples';

const DAY = 86_400_000;

const seo = {
  seoTitle: 'Contoh Judul SEO untuk Uji Panel Admin Andika Dev',
  seoDescription:
    'Deskripsi contoh ini hanya dipakai pada basis data uji lokal untuk memeriksa tampilan, aksesibilitas, dan alur kerja panel admin.',
};

function articleBody(mediaId: string): RichTextDoc {
  return {
    type: 'doc',
    content: [
      { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Bagian awal' }] },
      { type: 'paragraph', content: [{ type: 'text', text: 'Paragraf contoh untuk uji lokal.' }] },
      {
        type: 'callout',
        attrs: { variant: 'tips' },
        content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Kotak tips contoh.' }] }],
      },
      { type: 'heading', attrs: { level: 2 }, content: [{ type: 'text', text: 'Bagian gambar' }] },
      { type: 'image', attrs: { mediaId, alt: 'Pola kotak ungu', caption: 'Keterangan contoh' } },
      {
        type: 'codeBlock',
        attrs: { language: 'typescript' },
        content: [{ type: 'text', text: 'const contoh = 1;' }],
      },
    ],
  };
}

export async function createSampleContent(handle: DatabaseHandle): Promise<void> {
  const app = createTestApp(handle, {
    start: new Date().toISOString(),
    mediaDirectory: join(tmpdir(), 'andikadev-media-palsu'),
  });
  const { content, taxonomy } = app.services;
  const image = async (name: string, alt: string | null, hue: number) =>
    uploadImage(app, { name, alt, file: pngFile(name, hue).buffer });
  const cover = await image('contoh-sampul.png', 'Pola kotak hijau sebagai sampul contoh', 40);
  const gallery = await image('contoh-galeri.png', 'Pola kotak ungu sebagai galeri contoh', 120);
  await image('contoh-hiasan.png', null, 210);

  const category = await taxonomy.saveCategory(owner, null, {
    name: 'Panduan Uji',
    slug: 'panduan-uji',
    description: null,
  });
  await taxonomy.saveTag(owner, null, 'contoh uji');

  const save = async (entity: ContentEntity, input: unknown, publish: boolean) =>
    (
      await content.save(owner, {
        entity,
        id: null,
        version: null,
        input,
        intent: { kind: publish ? 'publish' : 'save' },
      })
    ).id;

  const service = await save(
    'service',
    {
      ...emptyService,
      ...seo,
      name: 'Contoh Layanan Terbit',
      slug: 'contoh-layanan-terbit',
      summary: 'Layanan contoh pada basis data uji lokal.',
      body: docFromText('Isi layanan contoh.'),
      packages: ['Dasar', 'Lengkap'].map((name, index) => ({
        ...emptyPackage(),
        name: `Paket ${name}`,
        slug: `paket-${name.toLowerCase()}`,
        audience: 'Usaha yang baru mulai',
        outcome: 'Situs siap dipakai',
        priceMinIdr: 1_500_000 * (index + 1),
        priceMaxIdr: 2_500_000 * (index + 1),
        isFeatured: index === 1,
        features: [
          { text: 'Desain responsif', included: true },
          { text: 'Integrasi pembayaran', included: index === 1 },
        ],
      })),
    },
    true,
  );
  const ids: SampleIds = {
    service,
    product: await save(
      'product',
      {
        ...emptyProduct,
        ...seo,
        name: 'Contoh Produk',
        slug: 'contoh-produk',
        summary: 'Produk contoh pada basis data uji lokal.',
        body: docFromText('Isi produk contoh.'),
        priceIdr: 250_000,
      },
      true,
    ),
    project: await save(
      'project',
      {
        ...emptyProject,
        ...seo,
        title: 'Contoh Proyek',
        slug: 'contoh-proyek',
        categoryLabel: 'Situs usaha',
        summary: 'Proyek contoh pada basis data uji lokal.',
        problem: 'Situs lama lambat.',
        solution: 'Situs dibangun ulang.',
        results: [{ label: 'Waktu muat', value: '1,2 detik', sourceNote: 'Contoh catatan sumber' }],
        techStack: ['Next.js', 'PostgreSQL'],
        serviceId: service,
        coverMediaId: cover.id,
        gallery: [gallery.id],
      },
      false,
    ),
    article: await save(
      'article',
      {
        ...emptyArticle,
        ...seo,
        title: 'Contoh Artikel Terbit',
        slug: 'contoh-artikel-terbit',
        excerpt: 'Kutipan artikel contoh.',
        body: articleBody(gallery.id),
        coverMediaId: cover.id,
        categoryId: category.id,
        tags: ['contoh uji'],
        primaryKeyword: 'contoh uji',
      },
      true,
    ),
    testimonial: await save(
      'testimonial',
      {
        ...emptyTestimonial,
        authorName: 'Contoh Pemberi Testimoni',
        quote: 'Kutipan contoh pada basis data uji lokal.',
      },
      false,
    ),
    faq: await save(
      'faq',
      {
        ...emptyFaq,
        question: 'Apakah ini contoh pertanyaan?',
        slug: 'apakah-ini-contoh-pertanyaan',
        answer: docFromText('Ya, ini jawaban contoh.'),
      },
      true,
    ),
    page: await save(
      'page',
      {
        ...emptyPage,
        ...seo,
        title: 'Contoh Halaman',
        slug: 'contoh-halaman',
        body: docFromText('Isi halaman contoh pada basis data uji lokal.'),
      },
      true,
    ),
    lead: '',
  };
  await save(
    'faq',
    {
      ...emptyFaq,
      question: 'Apakah ini pertanyaan kedua?',
      slug: 'apakah-ini-pertanyaan-kedua',
      answer: docFromText('Ya, ini jawaban kedua.'),
      sortOrder: 1,
    },
    true,
  );

  const now = Date.now();
  const inserted = await handle.db
    .insert(leads)
    .values(
      Array.from({ length: 23 }, (_, index) => ({
        name: `Calon Klien ${String(index + 1).padStart(2, '0')}`,
        whatsapp: `62812${String(10_000_000 + index)}`,
        email: index % 2 === 0 ? `calon${String(index + 1)}@example.com` : null,
        serviceCategory: index % 3 === 0 ? ('website' as const) : ('aplikasi_android' as const),
        message:
          index === 0 ? '=HYPERLINK("https://contoh.invalid")' : 'Saya ingin bertanya biaya.',
        utmSource: index % 2 === 0 ? 'instagram' : null,
        consentRecordedAt: new Date(now - index * DAY),
        retainUntil: new Date(now + 300 * DAY),
        createdAt: new Date(now - index * DAY),
      })),
    )
    .returning({ id: leads.id });
  ids.lead = inserted.at(-1)?.id ?? '';

  const today = siteDay(new Date(now));
  await handle.db.insert(analyticsEventsDaily).values(
    Array.from({ length: 28 }, (_, index) => {
      const day = addDays(today, -index);
      const path = '/jasa/contoh-layanan';
      const shared = { day, path, service: 'contoh-layanan', device: 'mobile' as const };
      return [
        { ...shared, event: 'service_view', source: null, count: 40 + ((index * 7) % 23) },
        { ...shared, event: 'price_view', source: null, count: 12 + ((index * 5) % 9) },
        { ...shared, event: 'wa_click', source: 'instagram', count: 1 + ((index * 3) % 7) },
        { ...shared, event: 'wa_click', source: null, count: index % 4 },
      ];
    })
      .flat()
      .filter(({ count }) => count > 0),
  );
  await handle.db.insert(webVitalsDaily).values(
    (['/', '/jasa/[slug]'] as const).flatMap((template) =>
      (
        [
          ['LCP', 'good', 41, 1700],
          ['LCP', 'needs_improvement', 7, 3100],
          ['LCP', 'poor', 3, 5200],
          ['INP', 'good', 30, 90],
          ['INP', 'needs_improvement', 14, 320],
          ['CLS', 'good', 50, 0.02],
        ] as const
      ).map(([metric, rating, count, value]) => ({
        day: today,
        template,
        metric,
        rating,
        count,
        sumValue: count * value,
      })),
    ),
  );

  mkdirSync('e2e/.auth', { recursive: true });
  writeFileSync(sampleFile, JSON.stringify(ids));
}
