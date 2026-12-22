'use client';

import type { Route } from 'next';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Dialog } from '@/components/admin/dialog';
import { CheckboxField, TextAreaField, TextField } from '@/components/admin/fields';
import { ErrorSummary } from '@/components/admin/error-summary';
import { useNotices } from '@/components/admin/notices';
import { useSubmit } from '@/components/admin/use-submit';
import { Button } from '@/components/ui/button';
import { entityInfo } from '@/features/content/entities';
import { fieldLabel } from '@/features/content/labels';
import type { MediaDto } from '@/features/media/model';
import { callAction } from '@/lib/call-action';
import { createFormApi } from '@/lib/form';
import { formatBytes } from '@/lib/format';
import { ALT_MAX, ALT_RECOMMENDED } from '@/lib/media/limits';
import { contentEntities } from '@/lib/routes';
import { formatDateTime } from '@/lib/time';
import { mediaDetail, updateMediaDetails } from '../../_actions/media';
import { MediaThumb } from './media-thumb';

interface Usage {
  entityType: string;
  entityId: string;
  field: string;
  title: string;
  trashed: boolean;
}

function usageLink(usage: Usage): string {
  const entity = contentEntities.find((name) => name === usage.entityType);
  return entity === undefined
    ? '/admin/pengaturan'
    : `${entityInfo[entity].adminPath}/${usage.entityId}`;
}

export function MediaDetailDialog({
  media,
  usageCount,
  moving,
  onMove,
  onSaved,
  onClose,
}: Readonly<{
  media: MediaDto;
  usageCount: number;
  moving: boolean;
  onMove: () => void;
  onSaved: (media: MediaDto) => void;
  onClose: () => void;
}>) {
  const { notify } = useNotices();
  const { errors, attempt, pending, submit } = useSubmit();
  const [value, setValue] = useState(() => ({
    displayName: media.displayName,
    altText: media.altText,
    caption: media.caption,
    credit: media.credit,
    isDecorative: media.isDecorative,
  }));
  const [usedIn, setUsedIn] = useState<readonly Usage[] | null>(null);
  const [usageError, setUsageError] = useState('');
  const form = createFormApi(value, errors, setValue);
  const trashed = media.deletedAt !== null;

  useEffect(() => {
    let active = true;
    void callAction(() => mediaDetail({ id: media.id })).then((result) => {
      if (!active) return;
      if (result.ok) setUsedIn(result.data.usedIn);
      else setUsageError(result.error.message);
    });
    return () => {
      active = false;
    };
  }, [media.id]);

  return (
    <Dialog
      open
      size="wide"
      title={`Detail ${media.displayName}`}
      onClose={onClose}
      footer={
        <>
          {!trashed && usageCount > 0 ? (
            <p id="alasan-hapus" className="me-auto text-sm text-ink-muted">
              Media ini masih dipakai, jadi tidak dapat dihapus.
            </p>
          ) : null}
          <Button
            type="button"
            variant="outline"
            aria-describedby={!trashed && usageCount > 0 ? 'alasan-hapus' : undefined}
            disabled={moving || (!trashed && usageCount > 0)}
            onClick={onMove}
          >
            {trashed ? 'Pulihkan' : 'Pindahkan ke sampah'}
          </Button>
        </>
      }
    >
      <div className="grid gap-6 md:grid-cols-2">
        <div className="grid content-start gap-4">
          <MediaThumb media={media} />
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt className="text-ink-muted">Format</dt>
            <dd>{media.format.toUpperCase()}</dd>
            <dt className="text-ink-muted">Ukuran</dt>
            <dd>{formatBytes(media.bytes)}</dd>
            <dt className="text-ink-muted">Dimensi</dt>
            <dd>
              {media.width === null || media.height === null
                ? 'Tidak diketahui'
                : `${media.width} x ${media.height} piksel`}
            </dd>
            <dt className="text-ink-muted">Diunggah</dt>
            <dd>{formatDateTime(new Date(media.createdAt))}</dd>
          </dl>
          <section aria-labelledby="dipakai-di" className="grid gap-2">
            <h3 id="dipakai-di" className="font-bold">
              Dipakai di
            </h3>
            {usageError !== '' ? (
              <p className="text-danger">{usageError}</p>
            ) : usedIn === null ? (
              <p role="status">Memuat</p>
            ) : usedIn.length === 0 ? (
              <p className="text-ink-muted">Belum dipakai.</p>
            ) : (
              <ul className="grid gap-1">
                {usedIn.map((usage) => (
                  <li key={`${usage.entityType}-${usage.entityId}-${usage.field}`}>
                    <Link
                      href={usageLink(usage) as Route}
                      className="inline-block min-h-6 underline"
                    >
                      {usage.title}
                    </Link>
                    <span className="text-sm text-ink-muted">
                      , {fieldLabel(usage.field)}
                      {usage.trashed ? ' (di Sampah)' : ''}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
        <form
          noValidate
          className="grid content-start gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void submit(
              () => updateMediaDetails({ id: media.id, version: media.version, ...value }),
              (saved) => {
                notify('Detail media disimpan.');
                onSaved(saved);
              },
            );
          }}
        >
          <ErrorSummary errors={errors} labels={mediaFieldLabel} focusKey={attempt} />
          <TextField {...form.text('displayName')} label="Nama berkas" required max={120} />
          <TextAreaField
            {...form.optional('altText')}
            label="Teks alternatif"
            hint={`Jelaskan isi gambar dalam satu kalimat, sebaiknya tidak lebih dari ${ALT_RECOMMENDED} karakter.`}
            required={!value.isDecorative}
            max={ALT_MAX}
            rows={3}
          />
          <CheckboxField
            {...form.toggle('isDecorative')}
            label="Hanya hiasan, tanpa teks alternatif"
          />
          <TextField {...form.optional('caption')} label="Keterangan" max={300} />
          <TextField {...form.optional('credit')} label="Kredit" max={160} />
          <Button type="submit" disabled={pending || trashed} className="justify-self-start">
            {pending ? 'Menyimpan' : 'Simpan detail'}
          </Button>
          {trashed ? (
            <p className="text-sm">Pulihkan media dari Sampah untuk mengubahnya.</p>
          ) : null}
        </form>
      </div>
    </Dialog>
  );
}

const mediaLabels: Readonly<Record<string, string>> = {
  displayName: 'Nama berkas',
  altText: 'Teks alternatif',
  caption: 'Keterangan',
  credit: 'Kredit',
};

function mediaFieldLabel(field: string): string {
  return mediaLabels[field] ?? fieldLabel(field);
}
