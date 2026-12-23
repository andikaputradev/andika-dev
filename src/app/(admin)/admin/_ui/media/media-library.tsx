'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Badge } from '@/components/admin/badge';
import { ConfirmDialog } from '@/components/admin/confirm';
import { useNotices } from '@/components/admin/notices';
import { Panel } from '@/components/admin/page-header';
import { SelectField } from '@/components/admin/fields';
import { Button } from '@/components/ui/button';
import { MAX_BULK } from '@/features/content/entities';
import type { MediaDto } from '@/features/media/model';
import { callAction } from '@/lib/call-action';
import { formatBytes } from '@/lib/format';
import { mediaEntities, type MediaEntity } from '@/lib/media/public-id';
import { cn } from '@/lib/utils';
import { moveMedia } from '../../_actions/media';
import { MediaDetailDialog } from './media-detail-dialog';
import { MediaThumb } from './media-thumb';
import { Uploader } from './uploader';

export type LibraryItem = MediaDto & { usageCount: number };

const entityLabels: Record<MediaEntity, string> = {
  umum: 'Umum',
  layanan: 'Layanan',
  produk: 'Produk',
  portofolio: 'Portofolio',
  artikel: 'Artikel',
  testimoni: 'Testimoni',
  situs: 'Situs',
};

export function LibraryUploader({ videoEnabled }: Readonly<{ videoEnabled: boolean }>) {
  const router = useRouter();
  const [entity, setEntity] = useState<MediaEntity>('umum');
  return (
    <Panel title="Unggah media">
      <SelectField
        name="folder"
        label="Untuk"
        hint="Menentukan folder penyimpanan. Pilih Testimoni untuk bukti percakapan."
        value={entity}
        errors={undefined}
        options={mediaEntities.map((value) => ({ value, label: entityLabels[value] }))}
        onChange={setEntity}
        className="max-w-sm"
      />
      <Uploader
        key={entity}
        entity={entity}
        videoEnabled={videoEnabled}
        onUploaded={() => {
          router.refresh();
        }}
      />
    </Panel>
  );
}

function altBadge(media: MediaDto) {
  if (media.isDecorative) return <Badge>Hiasan</Badge>;
  return media.altText === null ? <Badge tone="warning">Tanpa alt</Badge> : null;
}

export function MediaLibrary({
  items,
  trash,
  layout,
}: Readonly<{ items: readonly LibraryItem[]; trash: boolean; layout: 'kisi' | 'daftar' }>) {
  const router = useRouter();
  const { notify, fail } = useNotices();
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [opened, setOpened] = useState<LibraryItem | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [failures, setFailures] = useState<readonly { name: string; reason: string }[]>([]);
  const chosen = items.filter((item) => selected.has(item.id));
  const used = chosen.filter((item) => item.usageCount > 0).length;

  async function move(targets: readonly LibraryItem[]) {
    setPending(true);
    const result = await callAction(() =>
      moveMedia({
        items: targets.map(({ id, version }) => ({ id, version })),
        to: trash ? 'active' : 'trash',
      }),
    );
    setPending(false);
    setConfirming(false);
    if (!result.ok) {
      fail(result.error);
      return;
    }
    const names = new Map(items.map((item) => [item.id, item.displayName]));
    setFailures(
      result.data.failed.map(({ id, reason }) => ({ name: names.get(id) ?? id, reason })),
    );
    setSelected(new Set());
    if (result.data.done > 0) {
      notify(`${result.data.done} media ${trash ? 'dipulihkan' : 'dipindahkan ke sampah'}.`);
    }
    if (result.data.failed.length > 0) fail(`${result.data.failed.length} media tidak berubah.`);
    router.refresh();
  }

  const checkbox = (item: LibraryItem) => (
    <label className="inline-flex size-9 items-center justify-center rounded-md bg-surface">
      <span className="sr-only">Pilih {item.displayName}</span>
      <input
        type="checkbox"
        checked={selected.has(item.id)}
        onChange={() => {
          setSelected((current) => {
            const next = new Set(current);
            if (!next.delete(item.id)) next.add(item.id);
            return next;
          });
        }}
        className="size-5 accent-action"
      />
    </label>
  );

  return (
    <div className="grid gap-4">
      <div
        role="group"
        aria-label="Aksi massal"
        className="flex min-h-11 flex-wrap items-center gap-3 rounded-lg border-2 border-line-soft bg-surface px-3 py-2"
      >
        <p role="status" className="text-sm">
          {chosen.length} dipilih
          {chosen.length > MAX_BULK ? `, maksimal ${MAX_BULK} sekaligus` : ''}
        </p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="ms-auto"
          disabled={chosen.length === 0 || chosen.length > MAX_BULK}
          onClick={() => {
            setConfirming(true);
          }}
        >
          {trash ? 'Pulihkan' : 'Pindahkan ke sampah'}
        </Button>
      </div>
      {failures.length === 0 ? null : (
        <div className="rounded-lg border-2 border-danger p-4">
          <p className="font-bold">Media yang tidak berubah</p>
          <ul className="mt-2 list-disc space-y-1 ps-5">
            {failures.map((item) => (
              <li key={item.name}>
                {item.name}: {item.reason}
              </li>
            ))}
          </ul>
        </div>
      )}
      <ul
        aria-label="Daftar media"
        className={cn(
          'grid gap-3',
          layout === 'kisi' && 'grid-cols-2 md:grid-cols-3 lg:grid-cols-5',
        )}
      >
        {items.map((item) => (
          <li
            key={item.id}
            className={cn(
              'relative rounded-lg border-2 border-line-soft bg-surface p-2',
              layout === 'daftar' && 'flex items-center gap-2',
            )}
          >
            <div className={cn(layout === 'kisi' && 'absolute start-3 top-3 z-(--z-raised)')}>
              {checkbox(item)}
            </div>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => {
                setOpened(item);
              }}
              className={cn(
                'min-w-0 text-start',
                layout === 'kisi' ? 'grid w-full gap-2' : 'flex flex-1 items-center gap-3',
              )}
            >
              <MediaThumb media={item} className={layout === 'daftar' ? 'w-16 shrink-0' : ''} />
              <span className="min-w-0">
                <span className="block text-sm font-semibold break-words">{item.displayName}</span>
                <span className="block text-xs text-ink-muted">
                  {item.format.toUpperCase()}, {formatBytes(item.bytes)},{' '}
                  {item.usageCount === 0 ? 'tidak terpakai' : `${item.usageCount} pemakaian`}
                </span>
                {altBadge(item)}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {opened === null ? null : (
        <MediaDetailDialog
          key={opened.id}
          media={opened}
          usageCount={opened.usageCount}
          moving={pending}
          onMove={() => {
            void move([opened]).then(() => {
              setOpened(null);
            });
          }}
          onClose={() => {
            setOpened(null);
          }}
          onSaved={() => {
            setOpened(null);
            router.refresh();
          }}
        />
      )}
      <ConfirmDialog
        open={confirming}
        title={trash ? 'Pulihkan media terpilih?' : 'Pindahkan media terpilih ke sampah?'}
        description={
          trash
            ? 'Media kembali tersedia di pustaka.'
            : used > 0
              ? `${used} media masih dipakai konten dan akan ditolak. Sisanya dapat dipulihkan selama 30 hari.`
              : 'Media dapat dipulihkan selama 30 hari sebelum dihapus permanen.'
        }
        confirmLabel={trash ? 'Pulihkan' : 'Pindahkan ke sampah'}
        destructive={!trash}
        pending={pending}
        onClose={() => {
          setConfirming(false);
        }}
        onConfirm={() => {
          void move(chosen);
        }}
      />
    </div>
  );
}
