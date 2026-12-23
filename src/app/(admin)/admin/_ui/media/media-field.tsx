'use client';

import { useState, type ReactNode } from 'react';
import { Field } from '@/components/admin/fields';
import { moveItem, SortableList } from '@/components/admin/sortable-list';
import { Button } from '@/components/ui/button';
import type { MediaDto } from '@/features/media/model';
import type { Binding } from '@/lib/form';
import type { MediaEntity } from '@/lib/media/public-id';
import { useMediaLibrary } from './media-context';
import { MediaPicker } from './media-picker';
import { MediaThumb } from './media-thumb';

interface MediaFieldProps extends Binding<string | null> {
  label: string;
  hint?: ReactNode;
  entity: MediaEntity;
  required?: boolean;
}

function altNote(media: MediaDto): string {
  if (media.isDecorative) return 'Hiasan, tanpa teks alternatif';
  return media.altText === null ? 'Teks alternatif belum diisi' : media.altText;
}

export function MediaField({
  name,
  value,
  errors,
  onChange,
  label,
  hint,
  entity,
  required = false,
}: MediaFieldProps) {
  const { media } = useMediaLibrary();
  const [picking, setPicking] = useState(false);
  const chosen = value === null ? undefined : media.get(value);
  return (
    <Field name={name} label={label} hint={hint} errors={errors} required={required}>
      {(control) => (
        <div className="grid gap-3">
          {value === null ? null : chosen === undefined ? (
            <p className="text-sm text-danger">Media terpilih tidak ditemukan.</p>
          ) : (
            <div className="flex items-start gap-3">
              <MediaThumb media={chosen} className="w-28 shrink-0" />
              <p className="min-w-0 text-sm break-words">
                <span className="block font-semibold">{chosen.displayName}</span>
                {altNote(chosen)}
              </p>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <Button
              id={control.id}
              type="button"
              variant="outline"
              aria-describedby={control['aria-describedby']}
              aria-label={`${value === null ? 'Pilih' : 'Ganti'} ${label.toLowerCase()}`}
              onClick={() => {
                setPicking(true);
              }}
            >
              {value === null ? 'Pilih gambar' : 'Ganti gambar'}
            </Button>
            {value === null ? null : (
              <Button
                type="button"
                variant="ghost"
                aria-label={`Lepas ${label.toLowerCase()}`}
                onClick={() => {
                  onChange(null);
                }}
              >
                Lepas
              </Button>
            )}
          </div>
          {picking ? (
            <MediaPicker
              title={`Pilih ${label.toLowerCase()}`}
              entity={entity}
              onClose={() => {
                setPicking(false);
              }}
              onPick={(item) => {
                onChange(item.id);
                setPicking(false);
              }}
            />
          ) : null}
        </div>
      )}
    </Field>
  );
}

interface GalleryFieldProps extends Binding<string[]> {
  label: string;
  hint?: ReactNode;
  entity: MediaEntity;
}

export function GalleryField({
  name,
  value,
  errors,
  onChange,
  label,
  hint,
  entity,
}: GalleryFieldProps) {
  const { media } = useMediaLibrary();
  const [picking, setPicking] = useState(false);
  const nameOf = (id: string) => media.get(id)?.displayName ?? 'Media tidak ditemukan';
  return (
    <Field name={name} label={label} hint={hint} errors={errors}>
      {(control) => (
        <div className="grid gap-3">
          <SortableList
            items={value}
            label={label}
            idOf={(id) => id}
            nameOf={nameOf}
            onMove={(from, to) => {
              onChange(moveItem(value, from, to));
            }}
          >
            {(id) => {
              const item = media.get(id);
              return (
                <div className="flex flex-wrap items-start gap-3">
                  {item === undefined ? null : (
                    <MediaThumb media={item} className="w-20 shrink-0" />
                  )}
                  <p className="min-w-0 flex-1 text-sm break-words">
                    <span className="block font-semibold">{nameOf(id)}</span>
                    {item === undefined ? '' : altNote(item)}
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    aria-label={`Keluarkan ${nameOf(id)}`}
                    onClick={() => {
                      onChange(value.filter((other) => other !== id));
                    }}
                  >
                    Keluarkan
                  </Button>
                </div>
              );
            }}
          </SortableList>
          <Button
            id={control.id}
            type="button"
            variant="outline"
            className="justify-self-start"
            aria-describedby={control['aria-describedby']}
            onClick={() => {
              setPicking(true);
            }}
          >
            Tambah gambar galeri
          </Button>
          {picking ? (
            <MediaPicker
              title="Tambah gambar galeri"
              entity={entity}
              onClose={() => {
                setPicking(false);
              }}
              onPick={(item) => {
                if (!value.includes(item.id)) onChange([...value, item.id]);
                setPicking(false);
              }}
            />
          ) : null}
        </div>
      )}
    </Field>
  );
}
