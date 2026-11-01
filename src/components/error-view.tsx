'use client';

import { Button } from '@/components/ui/button';

interface ErrorViewProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export function ErrorView({ error, reset }: ErrorViewProps) {
  return (
    <main
      id="konten-utama"
      className="mx-auto flex min-h-dvh max-w-xl flex-col items-start justify-center gap-4 px-6 py-16"
    >
      <h1 className="text-2xl font-semibold">Halaman gagal dimuat</h1>
      <p className="text-muted-foreground">
        Terjadi kesalahan di server. Muat ulang halaman; bila berulang, kirim kode rujukan di bawah
        lewat WhatsApp.
      </p>
      {error.digest ? (
        <p className="text-sm text-muted-foreground">Kode rujukan: {error.digest}</p>
      ) : null}
      <Button onClick={reset}>Muat ulang halaman</Button>
    </main>
  );
}
