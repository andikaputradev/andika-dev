'use client';

import { useState } from 'react';
import { Dialog } from '@/components/admin/dialog';
import { Button } from '@/components/ui/button';
import { changedFields } from '@/features/content/diff';
import type { ContentInputs } from '@/features/content/inputs';
import type { ContentRecord } from '@/features/content/record';
import type { ContentEntity } from '@/lib/routes';
import { DiffView } from './diff-view';

interface ConflictDialogProps<Entity extends ContentEntity> {
  message: string;
  value: ContentInputs[Entity];
  loadLatest: () => Promise<ContentRecord<Entity> | null>;
  onUseLatest: (latest: ContentRecord<Entity>) => void;
  onKeepMine: (latest: ContentRecord<Entity>) => void;
  onClose: () => void;
}

export function ConflictDialog<Entity extends ContentEntity>({
  message,
  value,
  loadLatest,
  onUseLatest,
  onKeepMine,
  onClose,
}: ConflictDialogProps<Entity>) {
  const [latest, setLatest] = useState<ContentRecord<Entity> | null>(null);
  const [pending, setPending] = useState(false);

  async function fetchLatest(then: (record: ContentRecord<Entity>) => void) {
    setPending(true);
    const record = await loadLatest();
    setPending(false);
    if (record !== null) then(record);
  }

  return (
    <Dialog
      open
      size={latest === null ? 'normal' : 'wide'}
      title="Konten berubah di tempat lain"
      description={message}
      onClose={onClose}
      footer={
        <>
          {latest === null ? (
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => {
                void fetchLatest(setLatest);
              }}
            >
              Lihat perbedaan
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                onKeepMine(latest);
              }}
            >
              Pertahankan isian saya
            </Button>
          )}
          <Button
            type="button"
            disabled={pending}
            onClick={() => {
              if (latest === null) void fetchLatest(onUseLatest);
              else onUseLatest(latest);
            }}
          >
            Muat ulang versi terbaru
          </Button>
        </>
      }
    >
      {latest === null ? (
        <p>
          Memuat ulang akan membuang isian yang belum tersimpan di tab ini. Lihat perbedaannya
          dahulu bila ragu.
        </p>
      ) : (
        <DiffView
          changes={changedFields(latest.input, value)}
          beforeLabel={`Tersimpan, versi ${latest.version}`}
          afterLabel="Isian Anda di tab ini"
        />
      )}
    </Dialog>
  );
}
