import Link from 'next/link';
import { MessageCircle } from 'lucide-react';
import { ThemeRoot } from '@/components/providers/theme-root';
import { Button } from '@/components/ui/button';
import { whatsappLink } from '@/config/site';

export default function NotFound() {
  return (
    <ThemeRoot>
      <main
        id="konten-utama"
        className="mx-auto flex min-h-dvh max-w-xl flex-col items-start justify-center gap-4 px-6 py-16"
      >
        <h1 className="text-2xl font-semibold">Halaman tidak ditemukan</h1>
        <p className="text-muted-foreground">
          Alamat mungkin salah atau halamannya sudah pindah. Kembali ke beranda atau tanya lewat
          WhatsApp.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/">Kembali ke beranda</Link>
          </Button>
          <Button asChild variant="outline">
            <a
              href={whatsappLink(
                'Halo Andika Putra Dev, saya tidak menemukan halaman yang saya cari.',
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle aria-hidden="true" />
              Tanya lewat WhatsApp
            </a>
          </Button>
        </div>
      </main>
    </ThemeRoot>
  );
}
