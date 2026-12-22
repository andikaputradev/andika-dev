import type { Metadata } from 'next';
import { ContentListPage } from '../../_pages/content-list-page';

export const metadata: Metadata = { title: 'Portofolio' };

export default function Page({ searchParams }: PageProps<'/admin/portofolio'>) {
  return <ContentListPage entity="project" searchParams={searchParams} />;
}
