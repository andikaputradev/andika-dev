import type { Metadata } from 'next';
import { loadEditor } from '../../../_ui/editor/load-editor';
import { ProductEditor } from '../../../_ui/entities/product-editor';

export const metadata: Metadata = { title: 'Tambah Produk' };

export default async function Page() {
  return <ProductEditor {...await loadEditor('product', null)} />;
}
