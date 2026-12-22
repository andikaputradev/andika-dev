'use client';

import { useQueryStates } from 'nuqs';
import { useState, useTransition } from 'react';
import { SelectField, TextField, type Option } from '@/components/admin/fields';
import { Button } from '@/components/ui/button';
import { auditListParams } from '@/lib/list-params';

export function AuditFilters({
  actions,
  entities,
}: Readonly<{ actions: readonly Option[]; entities: readonly Option[] }>) {
  const [pending, startTransition] = useTransition();
  const [params, setParams] = useQueryStates(auditListParams, {
    shallow: false,
    history: 'push',
    startTransition,
  });
  const [dari, setDari] = useState(params.dari);
  const [sampai, setSampai] = useState(params.sampai);
  return (
    <form
      role="search"
      aria-label="Saring log audit"
      aria-busy={pending}
      className="grid grid-cols-[repeat(auto-fit,minmax(min(11rem,100%),1fr))] items-end gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        void setParams({ dari, sampai, page: 1 });
      }}
    >
      <SelectField
        name="aksi"
        label="Tindakan"
        value={params.aksi}
        errors={undefined}
        options={[{ value: '', label: 'Semua' }, ...actions]}
        onChange={(aksi) => {
          void setParams({ aksi, page: 1 });
        }}
      />
      <SelectField
        name="entitas"
        label="Jenis data"
        value={params.entitas}
        errors={undefined}
        options={[{ value: '', label: 'Semua' }, ...entities]}
        onChange={(entitas) => {
          void setParams({ entitas, page: 1 });
        }}
      />
      <TextField
        name="dari"
        label="Dari tanggal"
        type="date"
        value={dari}
        errors={undefined}
        onChange={setDari}
      />
      <TextField
        name="sampai"
        label="Sampai tanggal"
        type="date"
        value={sampai}
        errors={undefined}
        onChange={setSampai}
      />
      <Button type="submit">Terapkan</Button>
    </form>
  );
}
