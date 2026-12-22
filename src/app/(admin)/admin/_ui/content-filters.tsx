'use client';

import { useQueryStates } from 'nuqs';
import { useState, useTransition } from 'react';
import { optionsOf, SelectField, TextField } from '@/components/admin/fields';
import { Button } from '@/components/ui/button';
import { listSorts, statusLabels, type ListSort } from '@/features/content/entities';
import { contentListParams } from '@/lib/list-params';

const sortLabels: Record<ListSort, string> = {
  updated: 'Terakhir diubah',
  title: 'Nama atau judul',
  published: 'Waktu terbit',
  order: 'Urutan tampil',
};

export function ContentFilters({ sortable }: Readonly<{ sortable: boolean }>) {
  const [pending, startTransition] = useTransition();
  const [params, setParams] = useQueryStates(contentListParams, {
    shallow: false,
    history: 'push',
    startTransition,
  });
  const [term, setTerm] = useState(params.q);

  return (
    <form
      role="search"
      aria-label="Saring daftar"
      aria-busy={pending}
      className="grid items-end gap-3 md:grid-cols-[minmax(0,1fr)_auto_auto_auto_auto]"
      onSubmit={(event) => {
        event.preventDefault();
        void setParams({ q: term.trim(), page: 1 });
      }}
    >
      <TextField
        name="q"
        label="Cari judul atau slug"
        type="search"
        value={term}
        errors={undefined}
        onChange={setTerm}
      />
      <SelectField
        name="status"
        label="Status"
        value={params.status ?? ''}
        errors={undefined}
        options={[
          { value: '', label: 'Semua' },
          ...optionsOf(statusLabels).filter((option) => option.value !== 'archived'),
        ]}
        onChange={(value) => {
          void setParams({ status: value === '' ? null : value, page: 1 });
        }}
      />
      <SelectField
        name="urut"
        label="Urutkan"
        value={params.urut}
        errors={undefined}
        options={listSorts
          .filter((sort) => sortable || sort !== 'order')
          .map((sort) => ({ value: sort, label: sortLabels[sort] }))}
        onChange={(value) => {
          void setParams({
            urut: value,
            arah: value === 'title' || value === 'order' ? 'asc' : 'desc',
            page: 1,
          });
        }}
      />
      <SelectField
        name="per"
        label="Per halaman"
        value={String(params.per)}
        errors={undefined}
        options={['20', '50', '100'].map((value) => ({ value, label: value }))}
        onChange={(value) => {
          void setParams({ per: value === '100' ? 100 : value === '50' ? 50 : 20, page: 1 });
        }}
      />
      <Button type="submit">Cari</Button>
    </form>
  );
}
