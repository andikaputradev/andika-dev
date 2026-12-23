'use client';

import { Badge } from '@/components/admin/badge';
import { CheckboxField, Fieldset, TextAreaField, TextField } from '@/components/admin/fields';
import type { SeoValues } from '@/features/content/seo-input';
import { seoThresholds } from '@/features/seo-lint/config';
import type { FormApi } from '@/lib/form';
import type { MediaEntity } from '@/lib/media/public-id';
import { cn } from '@/lib/utils';
import { useMediaLibrary } from '../media/media-context';
import { MediaField } from '../media/media-field';
import { MediaThumb } from '../media/media-thumb';
import type { SiteFacts } from './types';

function RangeNote({
  length,
  range,
}: Readonly<{ length: number; range: { min: number; max: number } }>) {
  const inside = length >= range.min && length <= range.max;
  return (
    <span className={cn(length > 0 && !inside && 'font-semibold')}>
      {length} karakter, disarankan {range.min} sampai {range.max}.
    </span>
  );
}

export function SeoFields({
  form,
  site,
  path,
  title,
  summary,
  coverId,
  mediaEntity,
}: Readonly<{
  form: FormApi<SeoValues>;
  site: SiteFacts;
  path: string | null;
  title: string;
  summary: string;
  coverId: string | null;
  mediaEntity: MediaEntity;
}>) {
  const { media } = useMediaLibrary();
  const { value } = form;
  const heading = value.seoTitle ?? `${title}${site.titleSuffix ?? ''}`;
  const description = value.seoDescription ?? (summary === '' ? site.description : summary) ?? '';
  const url = value.canonicalUrl ?? `${site.origin}${path ?? ''}`;
  const imageId = value.ogMediaId ?? coverId;
  const image = imageId === null ? undefined : media.get(imageId);

  return (
    <Fieldset legend="SEO dan berbagi">
      <TextField
        {...form.optional('seoTitle')}
        label="Judul SEO"
        hint={
          <RangeNote length={Array.from(value.seoTitle ?? '').length} range={seoThresholds.title} />
        }
      />
      <TextAreaField
        {...form.optional('seoDescription')}
        label="Deskripsi SEO"
        rows={3}
        hint={
          <RangeNote
            length={Array.from(value.seoDescription ?? '').length}
            range={seoThresholds.description}
          />
        }
      />
      <MediaField
        name={form.path('ogMediaId')}
        value={value.ogMediaId}
        errors={form.errorsOf('ogMediaId')}
        onChange={(next) => {
          form.set('ogMediaId', next);
        }}
        label="Gambar berbagi"
        hint="Kosongkan untuk memakai gambar sampul, atau kartu bawaan dari judul."
        entity={mediaEntity}
      />
      <details>
        <summary className="min-h-9 cursor-pointer content-center font-semibold">
          Pengaturan lanjutan
        </summary>
        <div className="grid gap-5 pt-3">
          <TextField
            {...form.optional('canonicalUrl')}
            label="Alamat kanonik"
            type="url"
            hint={`Isi hanya bila halaman ini salinan. Harus di ${site.origin}.`}
          />
          <CheckboxField
            {...form.toggle('noindex')}
            label="Sembunyikan halaman ini dari mesin pencari"
          />
          <p className="flex flex-wrap items-center gap-2 text-sm">
            Pengindeksan seluruh situs:
            <Badge tone={site.indexing ? 'success' : 'warning'}>
              {site.indexing ? 'Dibuka' : 'Ditutup'}
            </Badge>
            <span className="text-ink-muted">Diatur lewat konfigurasi, bukan dari panel ini.</span>
          </p>
        </div>
      </details>
      <div className="grid gap-4 md:grid-cols-2">
        <figure className="grid min-w-0 content-start gap-2">
          <figcaption className="text-sm font-semibold">Pratinjau hasil pencarian</figcaption>
          <div className="grid gap-1 rounded-lg border-2 border-line-soft p-3">
            <p className="text-xs break-all text-ink-muted">{url}</p>
            <p className="line-clamp-2 text-lg break-words text-link">
              {heading === '' ? 'Judul halaman' : heading}
            </p>
            <p className="line-clamp-3 text-sm break-words">
              {description === '' ? 'Deskripsi halaman belum diisi.' : description}
            </p>
          </div>
        </figure>
        <figure className="grid min-w-0 content-start gap-2">
          <figcaption className="text-sm font-semibold">Pratinjau saat dibagikan</figcaption>
          <div className="overflow-hidden rounded-lg border-2 border-line-soft">
            {image === undefined ? (
              <p className="grid aspect-video place-items-center bg-slot p-3 text-sm">
                Memakai gambar bawaan situs
              </p>
            ) : (
              <MediaThumb media={image} className="aspect-video" />
            )}
            <div className="grid gap-1 p-3">
              <p className="text-xs text-ink-muted">{new URL(site.origin).host}</p>
              <p className="line-clamp-2 font-semibold break-words">
                {heading === '' ? 'Judul halaman' : heading}
              </p>
              <p className="line-clamp-2 text-sm break-words">{description}</p>
            </div>
          </div>
        </figure>
      </div>
    </Fieldset>
  );
}
