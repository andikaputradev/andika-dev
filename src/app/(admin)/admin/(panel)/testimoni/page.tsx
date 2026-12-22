import type { Metadata } from 'next';
import { ContentListPage } from '../../_pages/content-list-page';

export const metadata: Metadata = { title: 'Testimoni' };

export default function Page({ searchParams }: PageProps<'/admin/testimoni'>) {
  return <ContentListPage entity="testimonial" searchParams={searchParams} />;
}
