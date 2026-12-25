'use client';

import type { Route } from 'next';
import Link from 'next/link';
import { useState } from 'react';
import {
  CheckboxField,
  Fieldset,
  NumberField,
  optionsOf,
  SelectField,
  TextAreaField,
  TextField,
} from '@/components/admin/fields';
import { entityInfo, serviceCategoryLabels } from '@/features/content/entities';
import { emptyPackage } from '@/features/services/empty-package';
import { priceUnitLabels } from '@/features/services/model';
import type { SeoValues } from '@/features/content/seo-input';
import type { PackageInput, ServiceInput } from '@/features/services/schemas';
import { narrowForm, type FormApi } from '@/lib/form';
import { formatRupiah } from '@/lib/format';
import { publicPathFor } from '@/lib/routes';
import { slugify } from '@/lib/slug';
import { ContentEditor } from '../editor/content-editor';
import { RowsField } from '../editor/rows-field';
import { SeoFields } from '../editor/seo-fields';
import { followTitle, SlugField } from '../editor/slug-field';
import type { EditorPageProps, FieldsProps } from '../editor/types';
import { RichTextField } from '../rich-text/rich-text-field';

function priceNote(item: PackageInput): string {
  if (item.priceOnRequest) return 'harga atas permintaan';
  if (item.priceMinIdr === null) return 'harga belum diisi';
  const range =
    item.priceMaxIdr === null
      ? formatRupiah(item.priceMinIdr)
      : `${formatRupiah(item.priceMinIdr)} sampai ${formatRupiah(item.priceMaxIdr)}`;
  return `${range} ${priceUnitLabels[item.priceUnit]}`;
}

function PackageFields({
  form,
  onFeature,
}: Readonly<{ form: FormApi<PackageInput>; onFeature: (on: boolean) => void }>) {
  const { value } = form;
  const [startsOpen] = useState(value.id === null);
  return (
    <details open={startsOpen} className="min-w-0">
      <summary className="min-h-9 cursor-pointer content-center">
        <span className="font-bold">{value.name === '' ? 'Paket baru' : value.name}</span>
        <span className="text-sm text-ink-muted">
          , {priceNote(value)}
          {value.isFeatured ? ', unggulan' : ''}
          {value.active ? '' : ', nonaktif'}
        </span>
      </summary>
      <div className="grid gap-5 pt-3">
        <div className="grid gap-5 md:grid-cols-2">
          <TextField
            {...form.text('name')}
            label="Nama paket"
            required
            max={80}
            onChange={(name) => {
              form.set('slug', followTitle(value.slug, value.name, name, value.id === null));
              form.set('name', name);
            }}
          />
          <TextField
            {...form.text('slug')}
            label="Slug paket"
            required
            onBlur={() => {
              form.set('slug', slugify(value.slug));
            }}
          />
        </div>
        <TextField {...form.text('audience')} label="Cocok untuk" required max={200} />
        <TextAreaField
          {...form.text('outcome')}
          label="Hasil yang didapat"
          required
          max={300}
          rows={2}
        />
        <CheckboxField
          {...form.toggle('priceOnRequest')}
          label="Harga atas permintaan"
          onChange={(on) => {
            form.set('priceOnRequest', on);
            if (on) {
              form.set('priceMinIdr', null);
              form.set('priceMaxIdr', null);
            }
          }}
        />
        <div className="grid gap-5 md:grid-cols-3">
          <NumberField
            {...form.amount('priceMinIdr')}
            label="Harga minimum (Rp)"
            grouped
            disabled={value.priceOnRequest}
          />
          <NumberField
            {...form.amount('priceMaxIdr')}
            label="Harga maksimum (Rp)"
            hint="Kosongkan bila harga tetap."
            grouped
            disabled={value.priceOnRequest}
          />
          <SelectField
            name={form.path('priceUnit')}
            value={value.priceUnit}
            errors={form.errorsOf('priceUnit')}
            label="Satuan harga"
            options={optionsOf(priceUnitLabels)}
            onChange={(unit) => {
              form.set('priceUnit', unit);
            }}
          />
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <TextField
            {...form.optional('durationText')}
            label="Estimasi waktu"
            hint="Contoh: 7 sampai 14 hari kerja."
            max={80}
          />
          <NumberField {...form.amount('revisionCount')} label="Jumlah revisi" />
        </div>
        <div className="grid gap-3">
          <p className="type-label">Butir fitur</p>
          <RowsField
            name={form.path('features')}
            label="Butir fitur"
            noun="butir"
            max={20}
            rows={value.features}
            errors={form.errorsOf('features')}
            create={() => ({ text: '', included: true })}
            nameOf={(item, index) => (item.text === '' ? `butir ${index + 1}` : item.text)}
            onChange={(features) => {
              form.set('features', features);
            }}
          >
            {(index) => {
              const item = form.item('features', index);
              return (
                <div className="grid gap-2 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
                  <TextField {...item.text('text')} label={`Teks butir ${index + 1}`} max={160} />
                  <CheckboxField {...item.toggle('included')} label="Termasuk" />
                </div>
              );
            }}
          </RowsField>
        </div>
        <div className="flex flex-wrap gap-x-6">
          <CheckboxField
            {...form.toggle('isFeatured')}
            label="Paket unggulan"
            onChange={onFeature}
          />
          <CheckboxField {...form.toggle('active')} label="Paket aktif" />
        </div>
      </div>
    </details>
  );
}

function ServiceFields({ form, record, choices }: FieldsProps<'service'>) {
  const { value } = form;
  return (
    <>
      <Fieldset legend="Informasi layanan">
        <TextField
          {...form.text('name')}
          label="Nama layanan"
          required
          max={80}
          onChange={(name) => {
            form.set('slug', followTitle(value.slug, value.name, name, record === null));
            form.set('name', name);
          }}
        />
        <SlugField
          entity="service"
          title={value.name}
          record={record}
          binding={form.text('slug')}
        />
        <TextField
          {...form.optional('headline')}
          label="Judul halaman"
          hint="Menjadi H1 halaman layanan. Bila kosong, dipakai nama layanan."
          max={110}
        />
        <div className="grid gap-5 md:grid-cols-2">
          <SelectField
            name="category"
            value={value.category}
            errors={form.errorsOf('category')}
            label="Kategori layanan"
            options={optionsOf(serviceCategoryLabels)}
            onChange={(category) => {
              form.set('category', category);
            }}
          />
          <NumberField
            {...form.count('sortOrder')}
            label="Urutan"
            hint="Angka kecil tampil dulu."
          />
        </div>
        <TextAreaField
          {...form.text('summary')}
          label="Ringkasan"
          hint="Minimal 20 karakter agar dapat terbit."
          max={300}
          rows={3}
        />
        <RichTextField
          name="body"
          label="Isi layanan"
          entity="layanan"
          value={value.body}
          errors={form.errorsOf('body')}
          onChange={(body) => {
            form.set('body', body);
          }}
        />
      </Fieldset>
      <Fieldset legend="Paket" hint="Minimal satu paket aktif dengan harga agar dapat terbit.">
        <RowsField
          name="packages"
          label="Paket"
          noun="paket"
          max={12}
          rows={value.packages}
          errors={form.errorsOf('packages')}
          create={emptyPackage}
          nameOf={(item, index) => (item.name === '' ? `paket ${index + 1}` : `paket ${item.name}`)}
          onChange={(packages) => {
            form.set('packages', packages);
          }}
        >
          {(index) => (
            <PackageFields
              form={form.item('packages', index)}
              onFeature={(on) => {
                form.set(
                  'packages',
                  value.packages.map((item, position) => ({
                    ...item,
                    isFeatured: position === index ? on : on ? false : item.isFeatured,
                  })),
                );
              }}
            />
          )}
        </RowsField>
      </Fieldset>
      {record === null ? null : (
        <Fieldset legend="FAQ terkait" hint="Kaitkan pertanyaan lewat halaman sunting FAQ.">
          {choices.relatedFaqs.length === 0 ? (
            <p className="text-ink-muted">Belum ada FAQ untuk layanan ini.</p>
          ) : (
            <ul className="grid gap-1">
              {choices.relatedFaqs.map((faq) => (
                <li key={faq.id}>
                  <Link
                    href={`${entityInfo.faq.adminPath}/${faq.id}` as Route}
                    className="inline-block min-h-6 underline"
                  >
                    {faq.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Fieldset>
      )}
    </>
  );
}

function ServiceSeo({
  form,
  site,
}: FieldsProps<'service'> & Pick<EditorPageProps<'service'>, 'site'>) {
  return (
    <SeoFields
      form={narrowForm<SeoValues, ServiceInput>(form)}
      site={site}
      path={publicPathFor('service', form.value.slug)}
      title={form.value.name}
      summary={form.value.summary}
      coverId={null}
      mediaEntity="layanan"
    />
  );
}

export function ServiceEditor(props: EditorPageProps<'service'>) {
  return (
    <ContentEditor
      {...props}
      entity="service"
      keepBackup
      titleOf={(value) => value.name}
      fields={ServiceFields}
      seo={ServiceSeo}
    />
  );
}
