'use client';

import { useQueryStates } from 'nuqs';
import { useState, useTransition } from 'react';
import { optionsOf, SelectField, TextField } from '@/components/admin/fields';
import { Button } from '@/components/ui/button';
import { leadStatusLabels } from '@/features/leads/model';
import { leadListParams } from '@/lib/list-params';

export function LeadFilters() {
  const [pending, startTransition] = useTransition();
  const [params, setParams] = useQueryStates(leadListParams, {
    shallow: false,
    history: 'push',
    startTransition,
  });
  const [draft, setDraft] = useState({
    q: params.q,
    utm: params.utm,
    dari: params.dari,
    sampai: params.sampai,
  });
  const field = (name: keyof typeof draft) => ({
    name,
    value: draft[name],
    errors: undefined,
    onChange: (value: string) => {
      setDraft((current) => ({ ...current, [name]: value }));
    },
  });
  return (
    <form
      role="search"
      aria-label="Saring leads"
      aria-busy={pending}
      className="grid grid-cols-[repeat(auto-fit,minmax(min(11rem,100%),1fr))] items-end gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        void setParams({ ...draft, q: draft.q.trim(), utm: draft.utm.trim(), page: 1 });
      }}
    >
      <TextField {...field('q')} label="Cari nama" type="search" />
      <SelectField
        name="status"
        label="Status"
        value={params.status ?? ''}
        errors={undefined}
        options={[{ value: '', label: 'Semua' }, ...optionsOf(leadStatusLabels)]}
        onChange={(value) => {
          void setParams({ status: value === '' ? null : value, page: 1 });
        }}
      />
      <TextField {...field('dari')} label="Dari tanggal" type="date" />
      <TextField {...field('sampai')} label="Sampai tanggal" type="date" />
      <TextField {...field('utm')} label="UTM" type="search" />
      <Button type="submit">Terapkan</Button>
    </form>
  );
}
