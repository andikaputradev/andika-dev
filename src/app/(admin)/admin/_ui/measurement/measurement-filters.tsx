'use client';

import { useQueryStates } from 'nuqs';
import { useTransition } from 'react';
import { optionsOf, SelectField } from '@/components/admin/fields';
import {
  eventLabels,
  measurementRanges,
  type MeasurementRange,
} from '@/features/measurement/model';
import { measurementParams } from '@/lib/list-params';

const ranges = measurementRanges.map((range) => ({
  value: String(range),
  label: `${range} hari terakhir`,
}));
const events = optionsOf(eventLabels);

export function MeasurementFilters() {
  const [pending, startTransition] = useTransition();
  const [params, setParams] = useQueryStates(measurementParams, {
    shallow: false,
    history: 'push',
    startTransition,
  });
  return (
    <form
      role="search"
      aria-label="Saring analitik"
      aria-busy={pending}
      className="grid items-end gap-3 md:grid-cols-3"
      onSubmit={(event) => {
        event.preventDefault();
      }}
    >
      <SelectField
        name="hari"
        label="Rentang"
        value={String(params.hari)}
        errors={undefined}
        options={ranges}
        onChange={(value) => {
          void setParams({ hari: Number(value) as MeasurementRange });
        }}
      />
      <SelectField
        name="kejadian"
        label="Kejadian pada grafik"
        value={params.kejadian}
        errors={undefined}
        options={events}
        onChange={(kejadian) => {
          void setParams({ kejadian });
        }}
      />
    </form>
  );
}
