export const templates = [
  { template: '/', label: 'Beranda' },
  { template: '/jasa', label: 'Daftar layanan' },
  { template: '/jasa/[slug]', label: 'Layanan' },
  { template: '/harga', label: 'Harga' },
  { template: '/portofolio', label: 'Daftar portofolio' },
  { template: '/portofolio/[slug]', label: 'Studi kasus' },
  { template: '/blog', label: 'Blog' },
  { template: '/blog/halaman/[nomor]', label: 'Blog, halaman lanjutan', listed: false },
  { template: '/blog/kategori/[slug]', label: 'Kategori blog', listed: false },
  {
    template: '/blog/kategori/[slug]/halaman/[nomor]',
    label: 'Kategori blog, halaman lanjutan',
    listed: false,
  },
  { template: '/blog/tag/[slug]', label: 'Tag blog', listed: false },
  {
    template: '/blog/tag/[slug]/halaman/[nomor]',
    label: 'Tag blog, halaman lanjutan',
    listed: false,
  },
  { template: '/blog/[slug]', label: 'Artikel' },
  { template: '/testimoni', label: 'Testimoni' },
  { template: '/faq', label: 'FAQ' },
  { template: '/kontak', label: 'Kontak' },
  { template: '/kontak/terima-kasih', label: 'Terima kasih', listed: false },
  { template: '/[slug]', label: 'Tentang dan kebijakan' },
] as const satisfies readonly { template: string; label: string; listed?: false }[];

const patterns = templates.map((entry) => ({
  ...entry,
  pattern: new RegExp(
    `^${entry.template.replace('[nomor]', '[1-9]\\d{0,3}').replace('[slug]', '[a-z0-9-]{1,80}')}$`,
  ),
}));

export interface MeasuredPage {
  path: string;
  template: string;
  service: string | null;
}

export function measuredPage(path: string, listed: ReadonlySet<string>): MeasuredPage | null {
  const match = patterns.find(({ pattern }) => pattern.test(path));
  if (match === undefined) return null;
  const { template } = match;
  if ('listed' in match) return { path: template, template, service: null };
  if (!listed.has(path)) return null;
  return {
    path,
    template,
    service: template === '/jasa/[slug]' ? path.slice('/jasa/'.length) : null,
  };
}

export function templateLabel(template: string): string {
  return templates.find((entry) => entry.template === template)?.label ?? template;
}
