import type { Metadata } from 'next';
import { ContentOrderPage } from '../../../_ui/content-order-page';

export const metadata: Metadata = { title: 'Urutan Portofolio' };

export default function Page() {
  return <ContentOrderPage entity="project" />;
}
