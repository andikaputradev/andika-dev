'use client';

import dynamic from 'next/dynamic';
import type { ReactNode } from 'react';
import type { RichTextProfile } from '@/features/content/rich-text/schema';
import type { RichTextDoc } from '@/features/content/rich-text/types';
import { fieldId } from '@/lib/form';
import type { MediaEntity } from '@/lib/media/public-id';

const RichTextEditor = dynamic(() => import('./editor'), {
  ssr: false,
  loading: () => (
    <p role="status" className="min-h-60 rounded-md border-2 border-line-soft p-4">
      Memuat editor
    </p>
  ),
});

interface RichTextFieldProps {
  name: string;
  label: string;
  hint?: ReactNode;
  errors: readonly string[] | undefined;
  required?: boolean;
  profile?: RichTextProfile;
  placeholder?: string;
  entity: MediaEntity;
  value: RichTextDoc;
  onChange: (doc: RichTextDoc) => void;
}

export function RichTextField({
  name,
  label,
  hint,
  errors,
  required = false,
  profile = 'full',
  placeholder = 'Tulis di sini',
  ...rest
}: RichTextFieldProps) {
  const id = fieldId(name);
  const invalid = errors !== undefined && errors.length > 0;
  const described = [hint !== undefined && `${id}-petunjuk`, invalid && `${id}-galat`]
    .filter(Boolean)
    .join(' ');
  return (
    <div className="grid content-start gap-1.5" data-field={name}>
      <p className="type-label">
        {label}
        {required ? <span className="text-ink-muted"> (wajib)</span> : null}
      </p>
      <RichTextEditor
        id={id}
        label={label}
        describedBy={described === '' ? undefined : described}
        invalid={invalid}
        profile={profile}
        placeholder={placeholder}
        {...rest}
      />
      {hint === undefined ? null : (
        <p id={`${id}-petunjuk`} className="text-sm text-ink-muted">
          {hint}
        </p>
      )}
      {invalid ? (
        <p id={`${id}-galat`} className="text-sm font-semibold text-danger">
          {label}: {errors.join(', ')}
        </p>
      ) : null}
    </div>
  );
}
