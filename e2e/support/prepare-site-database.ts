import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { emptyArticle } from '../../src/features/articles/schemas';
import { createDatabase } from '../../src/server/db/database';
import { runSeed } from '../../src/server/db/seed/run';
import { createTestApp, owner, uploadImage } from '../../tests/integration/app';
import { servers } from '../servers';
import { pngFile } from './image';
import { ensureDatabase, resetDatabase } from './local-database';
import { siteArticleBody } from './site-article';
import { addSiteSamples } from './site-samples';

const url = new Map(Object.entries(servers.situs.env)).get('DATABASE_URL');
const adminUrl = process.env.DATABASE_URL;
if (!url || !adminUrl) throw new Error('DATABASE_URL untuk e2e belum diisi.');

await ensureDatabase(url, adminUrl);
await resetDatabase(url);

const handle = createDatabase(url, { max: 2 });
await runSeed(handle.db);

const app = createTestApp(handle, {
  start: new Date().toISOString(),
  mediaDirectory: join(tmpdir(), 'andikadev-media-palsu'),
});
const cover = await uploadImage(app, {
  name: 'sampul-uji.png',
  alt: 'Pola kotak hijau sebagai sampul uji',
  file: pngFile('sampul-uji.png', 150).buffer,
});
const category = await app.services.taxonomy.saveCategory(owner, null, {
  name: 'Persiapan',
  slug: 'persiapan',
  description: null,
});
await app.services.content.save(owner, {
  entity: 'article',
  id: null,
  version: null,
  input: {
    ...emptyArticle,
    title: 'Domain dan hosting sebaiknya atas nama siapa?',
    slug: 'domain-hosting-atas-nama-siapa',
    excerpt: 'Alasan domain dan hosting perlu terdaftar atas nama pemilik usaha.',
    body: siteArticleBody(cover.id),
    coverMediaId: cover.id,
    categoryId: category.id,
    cluster: 'website',
    tags: ['nama domain', 'serah terima'],
    seoTitle: 'Domain dan Hosting Sebaiknya Atas Nama Siapa? | Uji',
    seoDescription:
      'Alasan domain dan hosting perlu terdaftar atas nama pemilik usaha, beda keduanya, dan data yang perlu disiapkan sebelum membeli.',
  },
  intent: { kind: 'publish' },
});
await addSiteSamples(app, handle.db, cover.id, category.id);
await app.services.redirects.importCsv(
  owner,
  [
    readFileSync('docs/phase3/redirect-situs-lama.csv', 'utf8').trim(),
    '/uji/sementara,/jasa,302',
    '/uji/sementara-metode,/harga,307',
    '/uji/permanen-metode,/harga,308',
    '/uji/ke-whatsapp,https://wa.me/6287730139582,302',
    '/uji/dihapus,,410',
  ].join('\n'),
);
await handle.close();
