import type { Metadata } from 'next';
import { ContentOrderPage } from '../../../_pages/content-order-page';

export const metadata: Metadata = { title: 'Urutan Testimoni' };

export default function Page() {
  return <ContentOrderPage entity="testimonial" />;
}
