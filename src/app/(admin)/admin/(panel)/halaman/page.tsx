import type { Metadata } from 'next';
import { ContentListPage } from '../../_pages/content-list-page';

export const metadata: Metadata = { title: 'Halaman' };

export default function Page({ searchParams }: PageProps<'/admin/halaman'>) {
  return <ContentListPage entity="page" searchParams={searchParams} />;
}
