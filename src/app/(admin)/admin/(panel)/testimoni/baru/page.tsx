import type { Metadata } from 'next';
import { loadEditor } from '../../../_pages/load-editor';
import { TestimonialEditor } from '../../../_ui/entities/testimonial-editor';

export const metadata: Metadata = { title: 'Tambah Testimoni' };

export default async function Page() {
  return <TestimonialEditor {...await loadEditor('testimonial', null)} />;
}
