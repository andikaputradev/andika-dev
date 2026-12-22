'use client';

import type { Route } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { StatusBadge } from '@/components/admin/badge';
import { ConfirmDialog } from '@/components/admin/confirm';
import { useNotices } from '@/components/admin/notices';
import { SortHeader } from '@/components/admin/pagination';
import { Button } from '@/components/ui/button';
import {
  entityInfo,
  MAX_BULK,
  type ContentStatus,
  type ListSort,
} from '@/features/content/entities';
import { CONFIRM_WORD } from '@/features/content/record';
import { callAction } from '@/lib/call-action';
import type { ContentEntity } from '@/lib/routes';
import { formatDateTime } from '@/lib/time';
import { bulkContent, purgeContent } from '../_actions/content';

export interface ContentRow {
  id: string;
  title: string;
  slug: string | null;
  note: string | null;
  status: ContentStatus;
  publishedAt: Date | null;
  updatedAt: Date;
  version: number;
}

type BulkKind = 'publish' | 'withdraw' | 'trash' | 'restore';

const bulkLabels: Record<BulkKind, { button: string; title: string; done: string }> = {
  publish: { button: 'Terbitkan', title: 'Terbitkan konten terpilih?', done: 'diterbitkan' },
  withdraw: { button: 'Tarik ke draf', title: 'Tarik konten terpilih ke draf?', done: 'ditarik' },
  trash: {
    button: 'Pindahkan ke sampah',
    title: 'Pindahkan konten terpilih ke sampah?',
    done: 'dipindahkan ke sampah',
  },
  restore: { button: 'Pulihkan', title: 'Pulihkan konten terpilih?', done: 'dipulihkan' },
};

interface ContentTableProps {
  entity: ContentEntity;
  rows: readonly ContentRow[];
  trash: boolean;
  sort: ListSort;
  direction: 'asc' | 'desc';
  sortHrefs: Record<'title' | 'published' | 'updated', string>;
}

export function ContentTable({
  entity,
  rows,
  trash,
  sort,
  direction,
  sortHrefs,
}: ContentTableProps) {
  const info = entityInfo[entity];
  const router = useRouter();
  const { notify, fail } = useNotices();
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [bulk, setBulk] = useState<BulkKind | null>(null);
  const [purging, setPurging] = useState<ContentRow | null>(null);
  const [pending, setPending] = useState(false);
  const [failures, setFailures] = useState<readonly { title: string; reason: string }[]>([]);
  const chosen = rows.filter((row) => selected.has(row.id));
  const allSelected = rows.length > 0 && chosen.length === rows.length;

  const toggle = (id: string) => {
    setSelected((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  };
  const toggleAll = () => {
    setSelected(allSelected ? new Set() : new Set(rows.map((row) => row.id)));
  };

  async function applyBulk(kind: BulkKind) {
    setPending(true);
    const result = await callAction(() =>
      bulkContent({
        entity,
        items: chosen.map(({ id, version }) => ({ id, version })),
        change: { kind },
      }),
    );
    setPending(false);
    setBulk(null);
    if (!result.ok) {
      fail(result.error);
      return;
    }
    setSelected(new Set());
    setFailures(result.data.failed);
    if (result.data.done > 0) notify(`${result.data.done} konten ${bulkLabels[kind].done}.`);
    if (result.data.failed.length > 0) fail(`${result.data.failed.length} konten tidak berubah.`);
    router.refresh();
  }

  async function applyPurge(row: ContentRow) {
    setPending(true);
    const result = await callAction(() =>
      purgeContent({ entity, id: row.id, version: row.version, confirm: CONFIRM_WORD }),
    );
    setPending(false);
    setPurging(null);
    if (result.ok) {
      notify(`${row.title} dihapus permanen.`);
      router.refresh();
    } else {
      fail(result.error);
    }
  }

  const checkbox = (row: ContentRow) => (
    <label className="inline-flex size-9 items-center justify-center">
      <span className="sr-only">Pilih {row.title}</span>
      <input
        type="checkbox"
        checked={selected.has(row.id)}
        onChange={() => {
          toggle(row.id);
        }}
        className="size-5 accent-action"
      />
    </label>
  );
  const titleLink = (row: ContentRow) => (
    <Link
      href={`${info.adminPath}/${row.id}` as Route}
      prefetch={false}
      className="inline-block min-h-6 underline font-semibold break-words"
    >
      {row.title}
    </Link>
  );
  const purgeButton = (row: ContentRow) =>
    trash ? (
      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={() => {
          setPurging(row);
        }}
      >
        Hapus permanen<span className="sr-only"> {row.title}</span>
      </Button>
    ) : null;
  const time = (value: Date | null) => (value === null ? 'Belum' : formatDateTime(value));
  const actions: BulkKind[] = trash ? ['restore'] : ['publish', 'withdraw', 'trash'];

  return (
    <div className="grid gap-4">
      <div
        role="group"
        aria-label="Aksi massal"
        className="flex min-h-11 flex-wrap items-center gap-3 rounded-lg border-2 border-line-soft bg-surface px-3 py-2"
      >
        <label className="inline-flex min-h-9 items-center gap-2 font-semibold">
          <input
            type="checkbox"
            checked={allSelected}
            onChange={toggleAll}
            className="size-5 accent-action"
          />
          Pilih semua di halaman ini
        </label>
        <p role="status" className="text-sm text-ink-muted">
          {chosen.length} dipilih
          {chosen.length > MAX_BULK ? `, maksimal ${MAX_BULK} sekaligus` : ''}
        </p>
        <div className="ms-auto flex flex-wrap gap-2">
          {actions.map((kind) => (
            <Button
              key={kind}
              type="button"
              size="sm"
              variant="outline"
              disabled={chosen.length === 0 || chosen.length > MAX_BULK}
              onClick={() => {
                setBulk(kind);
              }}
            >
              {bulkLabels[kind].button}
            </Button>
          ))}
        </div>
      </div>

      {failures.length === 0 ? null : (
        <div className="rounded-lg border-2 border-danger p-4">
          <p className="font-bold">Konten yang tidak berubah</p>
          <ul className="mt-2 list-disc space-y-1 ps-5">
            {failures.map((item) => (
              <li key={item.title}>
                {item.title}: {item.reason}
              </li>
            ))}
          </ul>
        </div>
      )}

      <table className="hidden w-full border-collapse md:table">
        <caption className="sr-only">
          Daftar {info.plural.toLowerCase()}
          {trash ? ' di Sampah' : ''}
        </caption>
        <thead className="border-b-2 border-line">
          <tr>
            <th scope="col" className="w-11">
              <span className="sr-only">Pilih</span>
            </th>
            <SortHeader
              label={info.titleLabel}
              active={sort === 'title'}
              direction={direction}
              href={sortHrefs.title}
            />
            <th scope="col" className="px-3 py-2 text-start font-semibold">
              Status
            </th>
            <SortHeader
              label="Waktu terbit"
              active={sort === 'published'}
              direction={direction}
              href={sortHrefs.published}
            />
            <SortHeader
              label="Terakhir diubah"
              active={sort === 'updated'}
              direction={direction}
              href={sortHrefs.updated}
            />
            {trash ? (
              <th scope="col" className="px-3 py-2 text-start font-semibold">
                Tindakan
              </th>
            ) : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-line-soft">
              <td>{checkbox(row)}</td>
              <th scope="row" className="max-w-sm px-3 py-2 text-start font-normal">
                {titleLink(row)}
                <span className="block text-sm break-all text-ink-muted">
                  {[row.slug, row.note].filter(Boolean).join(' | ')}
                </span>
              </th>
              <td className="px-3 py-2">
                <StatusBadge status={row.status} />
              </td>
              <td className="px-3 py-2 text-sm">{time(row.publishedAt)}</td>
              <td className="px-3 py-2 text-sm">{time(row.updatedAt)}</td>
              {trash ? <td className="px-3 py-2">{purgeButton(row)}</td> : null}
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="grid gap-3 md:hidden" aria-label={`Daftar ${info.plural.toLowerCase()}`}>
        {rows.map((row) => (
          <li
            key={row.id}
            className="flex gap-2 rounded-lg border-2 border-line-soft bg-surface p-3"
          >
            {checkbox(row)}
            <div className="grid min-w-0 gap-1">
              {titleLink(row)}
              {row.slug === null ? null : (
                <span className="text-sm break-all text-ink-muted">{row.slug}</span>
              )}
              <span>
                <StatusBadge status={row.status} />
              </span>
              <span className="text-sm text-ink-muted">Diubah {time(row.updatedAt)}</span>
              {purgeButton(row)}
            </div>
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={bulk !== null}
        title={bulk === null ? '' : bulkLabels[bulk].title}
        description={`${chosen.length} konten akan diproses satu per satu dan dicatat di log audit.`}
        confirmLabel={bulk === null ? '' : bulkLabels[bulk].button}
        destructive={bulk === 'trash'}
        pending={pending}
        onClose={() => {
          setBulk(null);
        }}
        onConfirm={() => {
          if (bulk !== null) void applyBulk(bulk);
        }}
      />
      <ConfirmDialog
        open={purging !== null}
        title="Hapus permanen?"
        description={`${purging?.title ?? ''} beserta riwayat versinya akan hilang dan tidak dapat dipulihkan.`}
        confirmLabel="Hapus permanen"
        word={CONFIRM_WORD}
        destructive
        pending={pending}
        onClose={() => {
          setPurging(null);
        }}
        onConfirm={() => {
          if (purging !== null) void applyPurge(purging);
        }}
      />
    </div>
  );
}
