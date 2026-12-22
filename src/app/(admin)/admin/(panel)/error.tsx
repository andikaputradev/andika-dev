'use client';

import { Button } from '@/components/ui/button';

export default function PanelError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="grid justify-items-start gap-4">
      <h1 className="text-2xl font-bold">Data gagal dimuat</h1>
      <p className="text-ink-muted">
        Server gagal membaca data. Coba lagi; bila berulang, periksa log dengan kode rujukan ini.
      </p>
      {error.digest === undefined ? null : <p>Kode rujukan: {error.digest}</p>}
      <Button onClick={reset}>Coba lagi</Button>
    </div>
  );
}
