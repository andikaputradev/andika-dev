'use client';

import { useEffect, useRef } from 'react';
import { fieldId, type FieldErrors } from '@/lib/form';

interface ErrorSummaryProps {
  errors: FieldErrors;
  labels: (field: string) => string;
  focusKey: number;
}

export function focusField(name: string): void {
  const direct = document.getElementById(fieldId(name));
  const target =
    direct ??
    document.querySelector<HTMLElement>(
      `[data-field="${CSS.escape(name)}"] :is(input, textarea, select, button, [contenteditable="true"])`,
    );
  for (let parent = target?.closest('details'); parent != null;) {
    parent.open = true;
    parent = parent.parentElement?.closest('details') ?? null;
  }
  target?.focus();
  target?.scrollIntoView({ block: 'center' });
}

export function ErrorSummary({ errors, labels, focusKey }: ErrorSummaryProps) {
  const ref = useRef<HTMLDivElement>(null);
  const entries = Object.entries(errors);
  const first = entries[0]?.[0];

  useEffect(() => {
    if (focusKey === 0 || first === undefined) return;
    if (first === '_form') ref.current?.focus();
    else focusField(first);
  }, [focusKey, first]);

  if (entries.length === 0) return null;
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="alert"
      className="rounded-lg border-2 border-danger bg-surface p-4"
    >
      <p className="font-bold text-danger">{entries.length} isian perlu diperbaiki</p>
      <ul className="mt-2 list-disc space-y-1 ps-5">
        {entries.map(([field, messages]) => (
          <li key={field}>
            {field === '_form' ? (
              messages.join(', ')
            ) : (
              <a
                href={`#${fieldId(field)}`}
                className="underline"
                onClick={(event) => {
                  event.preventDefault();
                  focusField(field);
                }}
              >
                {labels(field)}: {messages.join(', ')}
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
