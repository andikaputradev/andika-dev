import type { Metadata } from 'next';
import { ContentListPage } from '../../_pages/content-list-page';

export const metadata: Metadata = { title: 'Layanan' };

export default function Page({ searchParams }: PageProps<'/admin/layanan'>) {
  return <ContentListPage entity="service" searchParams={searchParams} />;
}
