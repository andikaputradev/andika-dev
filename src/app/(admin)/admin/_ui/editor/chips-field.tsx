'use client';

import { X } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { controlClass, Field } from '@/components/admin/fields';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function ChipsField({
  name,
  label,
  hint,
  value,
  errors,
  suggestions,
  normalize,
  max,
  onChange,
}: Readonly<{
  name: string;
  label: string;
  hint?: ReactNode;
  value: readonly string[];
  errors: readonly string[] | undefined;
  suggestions: readonly string[];
  normalize: (text: string) => string;
  max: number;
  onChange: (next: string[]) => void;
}>) {
  const listId = useId();
  const [draft, setDraft] = useState('');
  const [status, setStatus] = useState('');

  function add() {
    const names = draft
      .split(',')
      .map(normalize)
      .filter((item) => item !== '');
    const fresh = [...new Set(names)].filter((item) => !value.includes(item));
    const next = [...value, ...fresh].slice(0, max);
    setDraft('');
    if (next.length > value.length) {
      onChange(next);
      setStatus(`${next.slice(value.length).join(', ')} ditambahkan.`);
    }
  }

  return (
    <Field name={name} label={label} hint={hint} errors={errors}>
      {(control) => (
        <div className="grid gap-2">
          {value.length === 0 ? null : (
            <ul aria-label={`${label} terpilih`} className="flex flex-wrap gap-2">
              {value.map((item) => (
                <li
                  key={item}
                  className="inline-flex items-center gap-1 rounded-md bg-slot ps-3 text-sm"
                >
                  {item}
                  <button
                    type="button"
                    aria-label={`Hapus ${item}`}
                    className="inline-flex size-9 items-center justify-center rounded-md hover:bg-raised"
                    onClick={() => {
                      onChange(value.filter((other) => other !== item));
                      setStatus(`${item} dihapus.`);
                      document.getElementById(control.id)?.focus();
                    }}
                  >
                    <X aria-hidden="true" className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex gap-2">
            <input
              {...control}
              type="text"
              list={listId}
              value={draft}
              autoComplete="off"
              disabled={value.length >= max}
              onChange={(event) => {
                setDraft(event.target.value);
              }}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ',') return;
                event.preventDefault();
                add();
              }}
              onBlur={add}
              className={cn(controlClass, 'h-11')}
            />
            <Button
              type="button"
              variant="outline"
              disabled={draft.trim() === ''}
              aria-label={`Tambah ${label.toLowerCase()}`}
              onClick={add}
            >
              Tambah
            </Button>
          </div>
          <datalist id={listId}>
            {suggestions
              .filter((item) => !value.includes(item))
              .map((item) => (
                <option key={item} value={item} />
              ))}
          </datalist>
          <p role="status" className="sr-only">
            {status}
          </p>
        </div>
      )}
    </Field>
  );
}
