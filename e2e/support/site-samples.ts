import { emptyArticle } from '../../src/features/articles/schemas';
import { docFromText } from '../../src/features/content/rich-text/transform';
import { emptyPage } from '../../src/features/pages/schemas';
import type { TestApp } from '../../tests/integration/app';
import {
  projectInput,
  saveContent,
  testimonialInput,
} from '../../tests/integration/public-content';

const SAMPLE_ARTICLES = 13;

export async function addSiteSamples(app: TestApp, coverId: string, categoryId: string) {
  for (let index = 1; index <= SAMPLE_ARTICLES; index += 1) {
    const number = String(index).padStart(2, '0');
    app.clock.advance(-86_400_000);
    await saveContent(app, 'article', {
      ...emptyArticle,
      title: `Artikel uji nomor ${number}`,
      slug: `artikel-uji-${number}`,
      excerpt: `Data uji otomatis nomor ${number}, bukan artikel sungguhan.`,
      body: docFromText(`Isi artikel uji nomor ${number}.`),
      coverMediaId: coverId,
      categoryId,
      cluster: 'website',
      tags: ['nama domain'],
      seoTitle: `Artikel uji nomor ${number} | Andika Putra Dev`,
      seoDescription: `Data uji otomatis nomor ${number} untuk memeriksa daftar, halaman berikutnya, kategori, dan tag blog.`,
    });
  }
  app.clock.set(new Date().toISOString());

  const projects = [
    {
      slug: 'contoh-uji-website',
      categoryLabel: 'Website usaha',
      serviceCategory: 'website',
      ownershipType: 'own',
    },
    {
      slug: 'contoh-uji-aplikasi',
      categoryLabel: 'Aplikasi Android',
      serviceCategory: 'aplikasi_android',
      ownershipType: 'client',
    },
    {
      slug: 'contoh-uji-katalog',
      categoryLabel: 'Katalog produk',
      serviceCategory: 'website',
      ownershipType: 'client',
    },
  ];
  const saved: string[] = [];
  for (const [index, project] of projects.entries()) {
    const number = String(index + 1);
    const { id } = await saveContent(
      app,
      'project',
      await projectInput(app, project.slug, {
        ...project,
        title: `Contoh uji ${number}`,
        summary: `Data uji otomatis nomor ${number}, bukan pekerjaan sungguhan. Dipakai untuk memeriksa tata letak studi kasus, saringan layanan, dan data terstruktur.`,
        problem: 'Masalah pada data uji.\nParagraf kedua masalah.',
        solution: 'Solusi pada data uji.',
        coverMediaId: coverId,
        gallery: [coverId],
        techStack: ['Next.js', 'PostgreSQL'],
        liveUrl: 'https://example.com/hasil',
        sortOrder: index + 1,
        seoTitle: `Contoh uji ${number} | Andika Putra Dev`,
        seoDescription: `Data uji otomatis nomor ${number} untuk memeriksa halaman studi kasus, bukan pekerjaan sungguhan milik klien.`,
      }),
    );
    saved.push(id);
  }

  const sources = ['form', 'email', 'video', 'chat_screenshot', 'form'];
  for (const [index, sourceKind] of sources.entries()) {
    await saveContent(
      app,
      'testimonial',
      testimonialInput(`Penguji ${String(index + 1)}`, {
        quote: `Kutipan uji otomatis nomor ${String(index + 1)}, bukan ucapan klien sungguhan.`,
        authorRole: 'Akun uji',
        sourceKind,
        redactionConfirmed: sourceKind === 'chat_screenshot',
        projectId: saved[index] ?? null,
        sortOrder: index + 1,
      }),
    );
  }

  const pages = [
    { title: 'Tentang Halaman Uji', slug: 'tentang', kind: 'about' },
    { title: 'Kebijakan Privasi Uji', slug: 'kebijakan-privasi', kind: 'privacy' },
    { title: 'Syarat Layanan Uji', slug: 'syarat-layanan', kind: 'terms' },
    { title: 'Aksesibilitas Uji', slug: 'pernyataan-aksesibilitas', kind: 'accessibility' },
  ];
  for (const { title, slug, kind } of pages) {
    await saveContent(app, 'page', {
      ...emptyPage,
      title,
      slug,
      kind,
      body: docFromText(`Isi ${title} hanya untuk pengujian otomatis.`),
      seoTitle: `${title} | Andika Putra Dev`,
      seoDescription: `${title}: isi contoh untuk pengujian otomatis tata letak halaman, bukan naskah resmi yang berlaku.`,
    });
  }
}
