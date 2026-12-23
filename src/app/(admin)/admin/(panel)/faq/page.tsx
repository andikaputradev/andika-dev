import type { Metadata } from 'next';
import { ContentListPage } from '../../_pages/content-list-page';

export const metadata: Metadata = { title: 'FAQ' };

export default function Page({ searchParams }: PageProps<'/admin/faq'>) {
  return <ContentListPage entity="faq" searchParams={searchParams} />;
}
