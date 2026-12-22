import type { Metadata } from 'next';
import { loadEditor } from '../../../_ui/editor/load-editor';
import { ProductEditor } from '../../../_ui/entities/product-editor';

export const metadata: Metadata = { title: 'Sunting Produk' };

export default async function Page({ params }: PageProps<'/admin/produk/[id]'>) {
  const { id } = await params;
  return <ProductEditor key={id} {...await loadEditor('product', id)} />;
}
