'use client';

import { TextField } from '@/components/admin/fields';
import { Button } from '@/components/ui/button';
import type { ContentRecord } from '@/features/content/record';
import type { Binding } from '@/lib/form';
import { publicPathFor, type ContentEntity } from '@/lib/routes';
import { slugify } from '@/lib/slug';

export function followTitle(slug: string, before: string, after: string, isNew: boolean): string {
  return isNew && (slug === '' || slug === slugify(before)) ? slugify(after) : slug;
}

export function SlugField({
  entity,
  title,
  record,
  binding,
}: Readonly<{
  entity: ContentEntity;
  title: string;
  record: ContentRecord | null;
  binding: Binding<string>;
}>) {
  const saved = record !== null && 'slug' in record.input ? record.input.slug : null;
  const moved =
    record !== null && saved !== null && record.publishedAt !== null && saved !== binding.value;
  const path = publicPathFor(entity, binding.value === '' ? 'slug' : binding.value);
  const suggestion = slugify(title);
  return (
    <div className="grid gap-2">
      <TextField
        {...binding}
        label="Slug"
        required
        hint={
          path === null
            ? 'Huruf kecil, angka, dan tanda hubung.'
            : `Alamat halaman: ${path}. Huruf kecil, angka, dan tanda hubung.`
        }
        onBlur={() => {
          const clean = slugify(binding.value);
          if (clean !== binding.value) binding.onChange(clean);
        }}
      />
      {suggestion === '' || suggestion === binding.value ? null : (
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="justify-self-start"
          onClick={() => {
            binding.onChange(suggestion);
          }}
        >
          Buat slug dari judul
        </Button>
      )}
      {moved && path !== null ? (
        <p role="status" className="border-s-4 border-signal ps-3 text-sm">
          Halaman ini sudah pernah terbit. Setelah disimpan, alamat lama dialihkan permanen ke
          alamat baru dan tautan internal di artikel ikut diperbarui.
        </p>
      ) : null}
    </div>
  );
}
