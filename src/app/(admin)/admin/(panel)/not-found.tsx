import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function PanelNotFound() {
  return (
    <div className="grid justify-items-start gap-4">
      <h1 className="text-2xl font-bold">Halaman atau data tidak ditemukan</h1>
      <p className="text-ink-muted">Data mungkin sudah dihapus permanen, atau alamatnya keliru.</p>
      <Button asChild>
        <Link href="/admin">Kembali ke dasbor</Link>
      </Button>
    </div>
  );
}
