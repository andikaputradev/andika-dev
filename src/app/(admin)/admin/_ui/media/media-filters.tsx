'use client';

import { useQueryStates } from 'nuqs';
import { useState, useTransition } from 'react';
import { CheckboxField, SelectField, TextField } from '@/components/admin/fields';
import { Button } from '@/components/ui/button';
import { mediaSorts, type MediaSort } from '@/features/media/model';
import { mediaListParams } from '@/lib/list-params';

const sortLabels: Record<MediaSort, string> = {
  newest: 'Terbaru',
  oldest: 'Terlama',
  name: 'Nama',
  size: 'Ukuran terbesar',
};

export function MediaFilters() {
  const [pending, startTransition] = useTransition();
  const [params, setParams] = useQueryStates(mediaListParams, {
    shallow: false,
    history: 'push',
    startTransition,
  });
  const [term, setTerm] = useState(params.q);
  return (
    <form
      role="search"
      aria-label="Saring media"
      aria-busy={pending}
      className="grid items-end gap-3 md:grid-cols-4"
      onSubmit={(event) => {
        event.preventDefault();
        void setParams({ q: term.trim(), page: 1 });
      }}
    >
      <TextField
        name="q"
        label="Cari nama atau teks alternatif"
        type="search"
        value={term}
        errors={undefined}
        onChange={setTerm}
        className="md:col-span-3"
      />
      <Button type="submit">Cari</Button>
      <SelectField
        name="tipe"
        label="Jenis"
        value={params.tipe ?? ''}
        errors={undefined}
        options={[
          { value: '', label: 'Semua' },
          { value: 'image', label: 'Gambar' },
          { value: 'video', label: 'Video' },
        ]}
        onChange={(value) => {
          void setParams({ tipe: value === '' ? null : value, page: 1 });
        }}
      />
      <SelectField
        name="pakai"
        label="Pemakaian"
        value={params.pakai ?? ''}
        errors={undefined}
        options={[
          { value: '', label: 'Semua' },
          { value: 'used', label: 'Terpakai' },
          { value: 'unused', label: 'Tidak terpakai' },
        ]}
        onChange={(value) => {
          void setParams({ pakai: value === '' ? null : value, page: 1 });
        }}
      />
      <SelectField
        name="urut"
        label="Urutkan"
        value={params.urut}
        errors={undefined}
        options={mediaSorts.map((sort) => ({ value: sort, label: sortLabels[sort] }))}
        onChange={(urut) => {
          void setParams({ urut, page: 1 });
        }}
      />
      <SelectField
        name="tampil"
        label="Tampilan"
        value={params.tampil}
        errors={undefined}
        options={[
          { value: 'kisi', label: 'Kisi' },
          { value: 'daftar', label: 'Daftar' },
        ]}
        onChange={(tampil) => {
          void setParams({ tampil });
        }}
      />
      <CheckboxField
        name="tanpaAlt"
        label="Hanya tanpa teks alternatif"
        value={params.tanpaAlt}
        errors={undefined}
        onChange={(tanpaAlt) => {
          void setParams({ tanpaAlt, page: 1 });
        }}
        className="md:col-span-4"
      />
    </form>
  );
}
