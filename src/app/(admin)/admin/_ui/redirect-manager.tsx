'use client';

import { useRouter } from 'next/navigation';
import { useQueryStates } from 'nuqs';
import { useState, useTransition } from 'react';
import { Badge } from '@/components/admin/badge';
import { ConfirmDialog } from '@/components/admin/confirm';
import { Dialog } from '@/components/admin/dialog';
import { ErrorSummary } from '@/components/admin/error-summary';
import { CheckboxField, SelectField, TextField } from '@/components/admin/fields';
import { useNotices } from '@/components/admin/notices';
import { EmptyState } from '@/components/admin/page-header';
import { useSubmit } from '@/components/admin/use-submit';
import { Button } from '@/components/ui/button';
import { MAX_BULK } from '@/features/content/entities';
import {
  allowedRedirectHosts,
  parseCode,
  redirectCodes,
  type RedirectCode,
} from '@/features/redirects/domain';
import { callAction } from '@/lib/call-action';
import { createFormApi } from '@/lib/form';
import { redirectListParams } from '@/lib/list-params';
import { formatDateTime } from '@/lib/time';
import { removeRedirects, saveRedirect } from '../_actions/redirects';

export interface RedirectRow {
  id: string;
  fromPath: string;
  toPath: string | null;
  statusCode: number;
  source: 'manual' | 'slug_change' | 'import';
  version: number;
  updatedAt: Date;
}

const sourceLabels: Record<RedirectRow['source'], string> = {
  manual: 'Manual',
  slug_change: 'Ganti slug',
  import: 'Impor',
};

const codeLabels: Record<RedirectCode, string> = {
  301: '301, pindah permanen',
  302: '302, pindah sementara',
  307: '307, sementara dengan metode tetap',
  308: '308, permanen dengan metode tetap',
  410: '410, sudah dihapus',
};

const labels: Readonly<Record<string, string>> = {
  from: 'Path asal',
  to: 'Tujuan',
  code: 'Kode',
};

export function RedirectFilters() {
  const [pending, startTransition] = useTransition();
  const [params, setParams] = useQueryStates(redirectListParams, {
    shallow: false,
    history: 'push',
    startTransition,
  });
  const [term, setTerm] = useState(params.q);
  return (
    <form
      role="search"
      aria-label="Saring redirect"
      aria-busy={pending}
      className="grid items-end gap-3 md:grid-cols-[2fr_auto_1fr_1fr]"
      onSubmit={(event) => {
        event.preventDefault();
        void setParams({ q: term.trim(), page: 1 });
      }}
    >
      <TextField
        name="q"
        label="Cari path asal atau tujuan"
        type="search"
        value={term}
        errors={undefined}
        onChange={setTerm}
      />
      <Button type="submit">Cari</Button>
      <SelectField
        name="sumber"
        label="Sumber"
        value={params.sumber ?? ''}
        errors={undefined}
        options={[
          { value: '', label: 'Semua' },
          ...Object.entries(sourceLabels).map(([value, label]) => ({ value, label })),
        ]}
        onChange={(value) => {
          void setParams({
            sumber: value === '' ? null : value,
            page: 1,
          });
        }}
      />
      <SelectField
        name="urut"
        label="Urutkan"
        value={params.urut}
        errors={undefined}
        options={[
          { value: 'updated', label: 'Terakhir diubah' },
          { value: 'from', label: 'Path asal' },
        ]}
        onChange={(urut) => {
          void setParams({ urut, arah: urut === 'from' ? 'asc' : 'desc', page: 1 });
        }}
      />
    </form>
  );
}

export function RedirectManager({ rows }: Readonly<{ rows: readonly RedirectRow[] }>) {
  const router = useRouter();
  const { notify, fail } = useNotices();
  const [editing, setEditing] = useState<RedirectRow | 'new' | null>(null);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const chosen = rows.filter((row) => selected.has(row.id));

  async function remove() {
    setPending(true);
    const result = await callAction(() => removeRedirects({ ids: chosen.map((row) => row.id) }));
    setPending(false);
    setConfirming(false);
    if (result.ok) {
      setSelected(new Set());
      notify(`${result.data.removed} redirect dihapus.`);
      router.refresh();
    } else {
      fail(result.error);
    }
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          onClick={() => {
            setEditing('new');
          }}
        >
          Tambah redirect
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={chosen.length === 0 || chosen.length > MAX_BULK}
          onClick={() => {
            setConfirming(true);
          }}
        >
          Hapus terpilih
        </Button>
        <p role="status" className="text-sm text-ink-muted">
          {chosen.length} dipilih
        </p>
      </div>
      {rows.length === 0 ? (
        <EmptyState title="Tidak ada redirect yang cocok">
          Redirect juga dibuat otomatis saat slug halaman terbit diganti.
        </EmptyState>
      ) : (
        <ul className="grid gap-2" aria-label="Daftar redirect">
          {rows.map((row) => (
            <li
              key={row.id}
              className="flex items-start gap-2 rounded-lg border-2 border-line-soft bg-surface p-3"
            >
              <label className="inline-flex size-9 shrink-0 items-center justify-center">
                <span className="sr-only">Pilih {row.fromPath}</span>
                <input
                  type="checkbox"
                  checked={selected.has(row.id)}
                  onChange={() => {
                    setSelected((current) => {
                      const next = new Set(current);
                      if (!next.delete(row.id)) next.add(row.id);
                      return next;
                    });
                  }}
                  className="size-5 accent-action"
                />
              </label>
              <div className="grid min-w-0 flex-1 gap-1">
                <p className="font-semibold break-all">{row.fromPath}</p>
                <p className="text-sm break-all">
                  {row.toPath === null ? 'Tanpa tujuan, halaman dihapus' : `ke ${row.toPath}`}
                </p>
                <p className="flex flex-wrap items-center gap-2 text-sm text-ink-muted">
                  <Badge>{row.statusCode}</Badge>
                  {sourceLabels[row.source]}, {formatDateTime(row.updatedAt)}
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                aria-label={`Ubah ${row.fromPath}`}
                onClick={() => {
                  setEditing(row);
                }}
              >
                Ubah
              </Button>
            </li>
          ))}
        </ul>
      )}
      {editing === null ? null : (
        <RedirectDialog
          key={editing === 'new' ? 'new' : editing.id}
          row={editing === 'new' ? null : editing}
          onClose={() => {
            setEditing(null);
          }}
          onSaved={() => {
            setEditing(null);
            notify('Redirect disimpan.');
            router.refresh();
          }}
        />
      )}
      <ConfirmDialog
        open={confirming}
        title="Hapus redirect terpilih?"
        description={`${chosen.length} alamat lama akan kembali menampilkan halaman tidak ditemukan.`}
        confirmLabel="Hapus redirect"
        destructive
        pending={pending}
        onClose={() => {
          setConfirming(false);
        }}
        onConfirm={() => {
          void remove();
        }}
      />
    </div>
  );
}

function RedirectDialog({
  row,
  onClose,
  onSaved,
}: Readonly<{ row: RedirectRow | null; onClose: () => void; onSaved: () => void }>) {
  const { errors, attempt, pending, submit } = useSubmit();
  const [value, setValue] = useState({
    from: row?.fromPath ?? '',
    to: row?.toPath ?? '',
    flatten: false,
  });
  const [code, setCode] = useState<RedirectCode>(parseCode(row?.statusCode ?? 301) ?? 301);
  const form = createFormApi(value, errors, setValue);
  const chained = errors['to']?.some((message) => message.includes('ratakan')) ?? false;
  return (
    <Dialog
      open
      title={row === null ? 'Tambah redirect' : `Ubah ${row.fromPath}`}
      onClose={onClose}
    >
      <form
        noValidate
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          void submit(
            () =>
              saveRedirect({
                target: row === null ? null : { id: row.id, version: row.version },
                ...value,
                to: code === 410 ? '' : value.to,
                code,
              }),
            onSaved,
          );
        }}
      >
        <ErrorSummary
          errors={errors}
          focusKey={attempt}
          labels={(field) => labels[field] ?? 'Redirect'}
        />
        <TextField
          {...form.text('from')}
          label="Path asal"
          required
          hint="Contoh: /layanan/pembuatan-website. Huruf besar, garis miring di akhir, dan parameter dibuang otomatis."
        />
        <SelectField
          name="code"
          label="Kode"
          value={String(code)}
          errors={errors['code']}
          options={redirectCodes.map((item) => ({ value: String(item), label: codeLabels[item] }))}
          onChange={(next) => {
            setCode(parseCode(next) ?? 301);
          }}
        />
        {code === 410 ? null : (
          <TextField
            {...form.text('to')}
            label="Tujuan"
            required
            hint={`Path internal, atau alamat https pada ${allowedRedirectHosts.join(', ')}.`}
          />
        )}
        {chained || value.flatten ? (
          <CheckboxField {...form.toggle('flatten')} label="Ratakan rantai ke tujuan akhir" />
        ) : null}
        <Button type="submit" disabled={pending} className="justify-self-start">
          {pending ? 'Menyimpan' : 'Simpan redirect'}
        </Button>
      </form>
    </Dialog>
  );
}
