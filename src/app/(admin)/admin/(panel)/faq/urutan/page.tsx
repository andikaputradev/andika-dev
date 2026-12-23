import type { Metadata } from 'next';
import { ContentOrderPage } from '../../../_pages/content-order-page';

export const metadata: Metadata = { title: 'Urutan FAQ' };

export default function Page() {
  return <ContentOrderPage entity="faq" />;
}
