import type { Metadata } from 'next';
import { loadEditor } from '../../../_ui/editor/load-editor';
import { TestimonialEditor } from '../../../_ui/entities/testimonial-editor';

export const metadata: Metadata = { title: 'Sunting Testimoni' };

export default async function Page({ params }: PageProps<'/admin/testimoni/[id]'>) {
  const { id } = await params;
  return <TestimonialEditor key={id} {...await loadEditor('testimonial', id)} />;
}
