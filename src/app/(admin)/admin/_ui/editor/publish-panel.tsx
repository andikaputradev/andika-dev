'use client';

import type { Route } from 'next';
import Link from 'next/link';
import { useState } from 'react';
import { StatusBadge } from '@/components/admin/badge';
import { ConfirmDialog } from '@/components/admin/confirm';
import { TextField } from '@/components/admin/fields';
import { useNotices } from '@/components/admin/notices';
import { Panel } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { entityInfo } from '@/features/content/entities';
import type { ContentRecord } from '@/features/content/record';
import { callAction } from '@/lib/call-action';
import { publicPathFor, type ContentEntity } from '@/lib/routes';
import { formatDateTime, fromInputDateTime, toInputDateTime } from '@/lib/time';
import { createPreviewLink } from '../../_actions/content';
import type { EditorChange, EditorIntent } from './use-content-editor';

interface PublishPanelProps {
  entity: ContentEntity;
  record: ContentRecord | null;
  dirty: boolean;
  pending: string | null;
  saveStatus: string;
  scheduleErrors: readonly string[] | undefined;
  onSave: (intent: EditorIntent) => void;
  onChange: (change: EditorChange) => void;
}

export function PublishPanel({
  entity,
  record,
  dirty,
  pending,
  saveStatus,
  scheduleErrors,
  onSave,
  onChange,
}: PublishPanelProps) {
  const { notify, fail } = useNotices();
  const status = record?.status ?? 'draft';
  const scheduled = status === 'scheduled' && record?.publishedAt != null;
  const [schedule, setSchedule] = useState(
    scheduled && record.publishedAt !== null ? toInputDateTime(record.publishedAt) : '',
  );
  const [scheduleError, setScheduleError] = useState<string[] | undefined>();
  const [trashing, setTrashing] = useState(false);
  const busy = pending !== null;

  if (record !== null && record.deletedAt !== null) {
    return (
      <Panel title="Status">
        <StatusBadge status={record.status} trashed />
        <p className="text-sm">
          Konten ini hanya dapat dibaca selama berada di Sampah. Pulihkan untuk mengubahnya.
        </p>
        <Button
          type="button"
          disabled={busy}
          onClick={() => {
            onChange({ kind: 'restore' });
          }}
        >
          Pulihkan
        </Button>
      </Panel>
    );
  }

  const live = status === 'published' || status === 'scheduled';
  const hasPage = publicPathFor(entity, 'contoh') !== null;

  async function copyPreview(id: string) {
    const result = await callAction(() => createPreviewLink({ entity, id }));
    if (!result.ok) {
      fail(result.error);
      return;
    }
    try {
      await navigator.clipboard.writeText(result.data.url);
      notify(
        `Tautan pratinjau disalin, berlaku ${result.data.minutes} menit. Tautan baru dapat dibuka setelah halaman publik tersedia.`,
      );
    } catch {
      fail('Peramban menolak akses papan klip. Izinkan akses lalu coba lagi.');
    }
  }

  return (
    <Panel title="Status dan penerbitan">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <StatusBadge status={status} />
        {record?.publishedAt == null ? null : <span>{formatDateTime(record.publishedAt)}</span>}
      </div>
      <p role="status" className="min-h-5 text-sm text-ink-muted">
        {dirty && saveStatus.startsWith('Tersimpan')
          ? 'Ada perubahan yang belum disimpan'
          : saveStatus !== ''
            ? saveStatus
            : dirty
              ? 'Ada perubahan yang belum disimpan'
              : record === null
                ? 'Belum disimpan'
                : 'Semua perubahan tersimpan'}
      </p>
      <div className="grid gap-2">
        <Button type="submit" variant={live ? 'default' : 'outline'} disabled={busy}>
          {pending === 'save' ? 'Menyimpan' : live ? 'Simpan perubahan' : 'Simpan draf'}
        </Button>
        {status === 'published' ? null : (
          <Button
            type="button"
            disabled={busy}
            onClick={() => {
              onSave({ kind: 'publish' });
            }}
          >
            {pending === 'publish' ? 'Menerbitkan' : 'Terbitkan'}
          </Button>
        )}
        <Button asChild variant="ghost">
          <Link href={entityInfo[entity].adminPath as Route}>Batal</Link>
        </Button>
      </div>
      {status === 'published' ? null : (
        <div className="grid gap-2 border-t-2 border-line-soft pt-4">
          <TextField
            name="scheduleAt"
            type="datetime-local"
            label="Jadwalkan terbit (WIB)"
            value={schedule}
            errors={scheduleError ?? scheduleErrors}
            onChange={setSchedule}
          />
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => {
              const at = fromInputDateTime(schedule);
              if (at === null) {
                setScheduleError(['pilih tanggal dan jam']);
                return;
              }
              setScheduleError(undefined);
              onSave({ kind: 'schedule', at });
            }}
          >
            {pending === 'schedule' ? 'Menjadwalkan' : scheduled ? 'Ubah jadwal' : 'Jadwalkan'}
          </Button>
        </div>
      )}
      {record === null ? null : (
        <div className="grid gap-2 border-t-2 border-line-soft pt-4">
          <Button asChild variant="outline">
            <Link href={`/admin/lihat/${entity}/${record.id}` as Route}>Lihat pratinjau</Link>
          </Button>
          {hasPage ? (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                void copyPreview(record.id);
              }}
            >
              Salin tautan pratinjau
            </Button>
          ) : null}
          {live ? (
            <Button
              type="button"
              variant="ghost"
              disabled={busy || dirty}
              onClick={() => {
                onChange({ kind: 'withdraw' });
              }}
            >
              Tarik ke draf
            </Button>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            className="text-danger"
            disabled={busy || dirty}
            onClick={() => {
              setTrashing(true);
            }}
          >
            Pindahkan ke sampah
          </Button>
          {dirty ? (
            <p className="text-xs text-ink-muted">
              Simpan perubahan dahulu sebelum menarik atau memindahkan ke sampah.
            </p>
          ) : null}
        </div>
      )}
      <ConfirmDialog
        open={trashing}
        title="Pindahkan ke sampah?"
        description={
          live
            ? 'Konten ini langsung hilang dari situs publik. Konten dapat dipulihkan selama 30 hari.'
            : 'Konten dapat dipulihkan selama 30 hari.'
        }
        confirmLabel="Pindahkan ke sampah"
        destructive
        onClose={() => {
          setTrashing(false);
        }}
        onConfirm={() => {
          setTrashing(false);
          onChange({ kind: 'trash' });
        }}
      />
    </Panel>
  );
}
