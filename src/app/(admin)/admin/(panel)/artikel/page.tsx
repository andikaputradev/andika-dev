import type { Metadata } from 'next';
import { ContentListPage } from '../../_pages/content-list-page';

export const metadata: Metadata = { title: 'Artikel' };

export default function Page({ searchParams }: PageProps<'/admin/artikel'>) {
  return <ContentListPage entity="article" searchParams={searchParams} />;
}
