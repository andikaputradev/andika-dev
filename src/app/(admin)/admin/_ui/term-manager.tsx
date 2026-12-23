'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ConfirmDialog } from '@/components/admin/confirm';
import { Dialog } from '@/components/admin/dialog';
import { ErrorSummary } from '@/components/admin/error-summary';
import { TextAreaField, TextField } from '@/components/admin/fields';
import { useNotices } from '@/components/admin/notices';
import { EmptyState } from '@/components/admin/page-header';
import { useSubmit } from '@/components/admin/use-submit';
import { Button } from '@/components/ui/button';
import { callAction } from '@/lib/call-action';
import { createFormApi } from '@/lib/form';
import { slugify } from '@/lib/slug';
import { removeTerm, saveCategory, saveTag } from '../_actions/taxonomy';

export interface Term {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  version: number;
  articleCount: number;
}

type TermKind = 'category' | 'tag';

const nouns: Record<TermKind, string> = { category: 'kategori', tag: 'tag' };
const labels: Readonly<Record<string, string>> = {
  name: 'Nama',
  slug: 'Slug',
  description: 'Deskripsi',
};

export function TermManager({ kind, terms }: Readonly<{ kind: TermKind; terms: readonly Term[] }>) {
  const noun = nouns[kind];
  const router = useRouter();
  const { notify, fail } = useNotices();
  const [editing, setEditing] = useState<Term | 'new' | null>(null);
  const [removing, setRemoving] = useState<Term | null>(null);
  const [pending, setPending] = useState(false);

  async function remove(term: Term) {
    setPending(true);
    const result = await callAction(() =>
      removeTerm({ kind, target: { id: term.id, version: term.version } }),
    );
    setPending(false);
    setRemoving(null);
    if (result.ok) {
      notify(`${term.name} dihapus.`);
      router.refresh();
    } else {
      fail(result.error);
    }
  }

  return (
    <div className="grid gap-4">
      <Button
        type="button"
        className="justify-self-start"
        onClick={() => {
          setEditing('new');
        }}
      >
        Tambah {noun}
      </Button>
      {terms.length === 0 ? (
        <EmptyState title={`Belum ada ${noun}`} />
      ) : (
        <ul className="grid gap-2" aria-label={`Daftar ${noun}`}>
          {terms.map((term) => (
            <li
              key={term.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border-2 border-line-soft bg-surface p-3"
            >
              <div className="min-w-0">
                <p className="font-semibold break-words">{term.name}</p>
                <p className="text-sm break-all text-ink-muted">
                  {term.slug}, {term.articleCount} artikel
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  aria-label={`Ubah ${term.name}`}
                  onClick={() => {
                    setEditing(term);
                  }}
                >
                  Ubah
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="text-danger"
                  aria-label={`Hapus ${term.name}`}
                  onClick={() => {
                    if (term.articleCount > 0) {
                      fail(
                        `${term.name} masih dipakai ${term.articleCount} artikel. Pindahkan artikelnya dahulu.`,
                      );
                    } else {
                      setRemoving(term);
                    }
                  }}
                >
                  Hapus
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing === null ? null : (
        <TermDialog
          key={editing === 'new' ? 'new' : editing.id}
          kind={kind}
          term={editing === 'new' ? null : editing}
          onClose={() => {
            setEditing(null);
          }}
          onSaved={(name) => {
            setEditing(null);
            notify(`${name} disimpan.`);
            router.refresh();
          }}
        />
      )}
      <ConfirmDialog
        open={removing !== null}
        title={`Hapus ${noun}?`}
        description={`${removing?.name ?? ''} tidak dipakai artikel mana pun dan akan hilang dari pilihan.`}
        confirmLabel={`Hapus ${noun}`}
        destructive
        pending={pending}
        onClose={() => {
          setRemoving(null);
        }}
        onConfirm={() => {
          if (removing !== null) void remove(removing);
        }}
      />
    </div>
  );
}

function TermDialog({
  kind,
  term,
  onClose,
  onSaved,
}: Readonly<{
  kind: TermKind;
  term: Term | null;
  onClose: () => void;
  onSaved: (name: string) => void;
}>) {
  const noun = nouns[kind];
  const { errors, attempt, pending, submit } = useSubmit();
  const [value, setValue] = useState({
    name: term?.name ?? '',
    slug: term?.slug ?? '',
    description: term?.description ?? null,
  });
  const form = createFormApi(value, errors, setValue);
  const target = term === null ? null : { id: term.id, version: term.version };
  return (
    <Dialog open title={term === null ? `Tambah ${noun}` : `Ubah ${term.name}`} onClose={onClose}>
      <form
        noValidate
        className="grid gap-5"
        onSubmit={(event) => {
          event.preventDefault();
          void submit<unknown>(
            () =>
              kind === 'category'
                ? saveCategory({ target, input: value })
                : saveTag({ target, input: { name: value.name } }),
            () => {
              onSaved(value.name);
            },
          );
        }}
      >
        <ErrorSummary
          errors={errors}
          focusKey={attempt}
          labels={(field) => labels[field] ?? noun}
        />
        <TextField
          {...form.text('name')}
          label="Nama"
          required
          max={kind === 'category' ? 60 : 40}
          hint={kind === 'tag' ? 'Huruf besar dan spasi ganda diseragamkan otomatis.' : undefined}
          onChange={(name) => {
            if (term === null && (value.slug === '' || value.slug === slugify(value.name))) {
              form.set('slug', slugify(name));
            }
            form.set('name', name);
          }}
        />
        {kind === 'category' ? (
          <>
            <TextField {...form.text('slug')} label="Slug" required />
            <TextAreaField {...form.optional('description')} label="Deskripsi" max={300} rows={3} />
          </>
        ) : null}
        <Button type="submit" disabled={pending} className="justify-self-start">
          {pending ? 'Menyimpan' : `Simpan ${noun}`}
        </Button>
      </form>
    </Dialog>
  );
}
