export interface NavItem {
  label: string;
  href: string;
  children?: readonly { label: string; href: string }[];
}

export const adminNavigation: readonly NavItem[] = [
  { label: 'Dasbor', href: '/admin' },
  { label: 'Layanan', href: '/admin/layanan' },
  { label: 'Produk', href: '/admin/produk' },
  { label: 'Portofolio', href: '/admin/portofolio' },
  {
    label: 'Artikel',
    href: '/admin/artikel',
    children: [
      { label: 'Kategori', href: '/admin/artikel/kategori' },
      { label: 'Tag', href: '/admin/artikel/tag' },
    ],
  },
  { label: 'Testimoni', href: '/admin/testimoni' },
  { label: 'FAQ', href: '/admin/faq' },
  { label: 'Halaman', href: '/admin/halaman' },
  { label: 'Leads', href: '/admin/leads' },
  { label: 'Analitik', href: '/admin/analitik' },
  { label: 'Media', href: '/admin/media' },
  { label: 'Redirect', href: '/admin/redirect' },
  { label: 'Pengaturan', href: '/admin/pengaturan' },
  { label: 'Log audit', href: '/admin/log' },
  { label: 'Keamanan akun', href: '/admin/keamanan' },
];

export function isCurrentPath(pathname: string, item: NavItem): boolean {
  if (item.href === '/admin') return pathname === item.href;
  const inChild = item.children?.some((child) => pathname.startsWith(child.href)) ?? false;
  return !inChild && (pathname === item.href || pathname.startsWith(`${item.href}/`));
}
