'use client';

import { useState, type ReactNode } from 'react';
import { moveItem, SortableList } from '@/components/admin/sortable-list';
import { Button } from '@/components/ui/button';
import { fieldId } from '@/lib/form';

function useRowKeys(count: number) {
  const [state, setState] = useState(() => ({
    next: count,
    keys: Array.from({ length: count }, (_, index) => index),
  }));
  let current = state;
  if (state.keys.length !== count) {
    const extra = Math.max(0, count - state.keys.length);
    current = {
      next: state.next + extra,
      keys: [
        ...state.keys.slice(0, count),
        ...Array.from({ length: extra }, (_, index) => state.next + index),
      ],
    };
    setState(current);
  }
  return {
    keys: current.keys,
    move: (from: number, to: number) => {
      setState((previous) => ({ ...previous, keys: moveItem(previous.keys, from, to) }));
    },
    remove: (index: number) => {
      setState((previous) => ({
        ...previous,
        keys: previous.keys.filter((_, position) => position !== index),
      }));
    },
  };
}

interface RowsFieldProps<Row> {
  name: string;
  label: string;
  noun: string;
  max: number;
  rows: readonly Row[];
  errors: readonly string[] | undefined;
  create: () => Row;
  nameOf: (row: Row, index: number) => string;
  onChange: (rows: Row[]) => void;
  children: (index: number) => ReactNode;
}

export function RowsField<Row>({
  name,
  label,
  noun,
  max,
  rows,
  errors,
  create,
  nameOf,
  onChange,
  children,
}: RowsFieldProps<Row>) {
  const { keys, move, remove } = useRowKeys(rows.length);
  const id = fieldId(name);
  const invalid = errors !== undefined && errors.length > 0;
  return (
    <div role="group" aria-label={label} data-field={name} className="grid gap-3">
      {rows.length === 0 ? <p className="text-ink-muted">Belum ada {noun}.</p> : null}
      <SortableList
        items={rows}
        label={`Daftar ${noun}`}
        idOf={(_, index) => String(keys[index] ?? index)}
        nameOf={nameOf}
        onMove={(from, to) => {
          move(from, to);
          onChange(moveItem(rows, from, to));
        }}
      >
        {(row, index) => (
          <div className="grid gap-3">
            {children(index)}
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="justify-self-start text-danger"
              onClick={() => {
                remove(index);
                onChange(rows.filter((_, position) => position !== index));
                document.getElementById(id)?.focus();
              }}
            >
              Hapus {noun}
              <span className="sr-only">, {nameOf(row, index)}</span>
            </Button>
          </div>
        )}
      </SortableList>
      {invalid ? (
        <p id={`${id}-galat`} className="text-sm font-semibold text-danger">
          {label}: {errors.join(', ')}
        </p>
      ) : null}
      <Button
        id={id}
        type="button"
        variant="outline"
        className="justify-self-start"
        disabled={rows.length >= max}
        aria-describedby={invalid ? `${id}-galat` : undefined}
        onClick={() => {
          onChange([...rows, create()]);
        }}
      >
        Tambah {noun}
      </Button>
    </div>
  );
}
