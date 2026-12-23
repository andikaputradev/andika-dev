'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';

export function BackupCodes({ codes }: Readonly<{ codes: readonly string[] }>) {
  const [status, setStatus] = useState('');

  function download() {
    const url = URL.createObjectURL(
      new Blob([`Kode pemulihan panel admin\n\n${codes.join('\n')}\n`], { type: 'text/plain' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = 'kode-pemulihan-admin.txt';
    link.click();
    URL.revokeObjectURL(url);
    setStatus('Berkas kode pemulihan diunduh.');
  }

  return (
    <div className="grid gap-3">
      <ul
        aria-label="Kode pemulihan"
        className="grid grid-cols-2 gap-2 rounded-md bg-slot p-4 font-mono text-base"
      >
        {codes.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            navigator.clipboard.writeText(codes.join('\n')).then(
              () => {
                setStatus('Kode pemulihan disalin.');
              },
              () => {
                setStatus('Peramban menolak menyalin. Unduh berkasnya.');
              },
            );
          }}
        >
          Salin kode
        </Button>
        <Button type="button" variant="outline" onClick={download}>
          Unduh sebagai berkas
        </Button>
      </div>
      <p role="status" className="text-sm text-ink-muted">
        {status}
      </p>
    </div>
  );
}
