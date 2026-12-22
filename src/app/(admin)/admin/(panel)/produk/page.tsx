import type { Metadata } from 'next';
import { ContentListPage } from '../../_ui/content-list-page';

export const metadata: Metadata = { title: 'Produk' };

export default function Page({ searchParams }: PageProps<'/admin/produk'>) {
  return <ContentListPage entity="product" searchParams={searchParams} />;
}
