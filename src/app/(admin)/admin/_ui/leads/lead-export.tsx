'use client';

import { useState } from 'react';
import { Dialog } from '@/components/admin/dialog';
import { ErrorSummary } from '@/components/admin/error-summary';
import { useNotices } from '@/components/admin/notices';
import { useSubmit } from '@/components/admin/use-submit';
import { Button } from '@/components/ui/button';
import {
  leadColumnLabels,
  leadExportColumns,
  type LeadExportColumn,
  type LeadStatus,
} from '@/features/leads/model';
import { fieldId } from '@/lib/form';
import { prepareLeadExport } from '../../_actions/leads';

export interface LeadFilterValues {
  q: string;
  status: LeadStatus | null;
  from: string | null;
  until: string | null;
  utm: string;
}

const defaultColumns: readonly LeadExportColumn[] = [
  'createdAt',
  'status',
  'name',
  'whatsapp',
  'serviceCategory',
];

export function LeadExport({
  filter,
  total,
}: Readonly<{ filter: LeadFilterValues; total: number }>) {
  const { notify } = useNotices();
  const { errors, attempt, pending, submit } = useSubmit();
  const [open, setOpen] = useState(false);
  const [columns, setColumns] = useState<ReadonlySet<LeadExportColumn>>(new Set(defaultColumns));

  return (
    <>
      <Button
        type="button"
        variant="outline"
        disabled={total === 0}
        onClick={() => {
          setOpen(true);
        }}
      >
        Ekspor CSV
      </Button>
      {open ? (
        <Dialog
          open
          title="Ekspor leads"
          description={`${total} leads sesuai saringan. Berkas memuat data pribadi: simpan seperlunya dan hapus setelah dipakai. Ekspor dicatat di log audit tanpa isi datanya.`}
          onClose={() => {
            setOpen(false);
          }}
        >
          <form
            noValidate
            className="grid gap-5"
            onSubmit={(event) => {
              event.preventDefault();
              void submit(
                () =>
                  prepareLeadExport({
                    filter,
                    columns: leadExportColumns.filter((column) => columns.has(column)),
                  }),
                ({ token, rows }) => {
                  const link = document.createElement('a');
                  link.href = `/admin/leads/ekspor?token=${encodeURIComponent(token)}`;
                  link.download = '';
                  link.click();
                  notify(`Ekspor ${rows} leads dimulai.`);
                  setOpen(false);
                },
              );
            }}
          >
            <ErrorSummary errors={errors} focusKey={attempt} labels={() => 'Kolom'} />
            <fieldset id={fieldId('columns')} tabIndex={-1} className="grid gap-2 md:grid-cols-2">
              <legend className="type-label pb-2">Kolom yang diekspor</legend>
              {leadExportColumns.map((column) => (
                <label key={column} className="inline-flex min-h-9 items-center gap-2">
                  <input
                    type="checkbox"
                    checked={columns.has(column)}
                    onChange={() => {
                      setColumns((current) => {
                        const next = new Set(current);
                        if (!next.delete(column)) next.add(column);
                        return next;
                      });
                    }}
                    className="size-5 accent-action"
                  />
                  {leadColumnLabels[column]}
                </label>
              ))}
            </fieldset>
            <Button type="submit" disabled={pending} className="justify-self-start">
              {pending ? 'Menyiapkan' : `Ekspor ${total} leads`}
            </Button>
          </form>
        </Dialog>
      ) : null}
    </>
  );
}
