'use client';

import { Fieldset, NumberField, TextAreaField, TextField } from '@/components/admin/fields';
import type { SeoValues } from '@/features/content/seo-input';
import type { ProductInput } from '@/features/products/schemas';
import { narrowForm } from '@/lib/form';
import { publicPathFor } from '@/lib/routes';
import { ContentEditor } from '../editor/content-editor';
import { SeoFields } from '../editor/seo-fields';
import { followTitle, SlugField } from '../editor/slug-field';
import type { EditorPageProps, FieldsProps } from '../editor/types';
import { RichTextField } from '../rich-text/rich-text-field';

function ProductFields({ form, record }: FieldsProps<'product'>) {
  const { value } = form;
  return (
    <Fieldset
      legend="Informasi produk"
      hint="Produk belum punya halaman publik sendiri. Data disiapkan untuk fase berikutnya."
    >
      <TextField
        {...form.text('name')}
        label="Nama produk"
        required
        max={120}
        onChange={(name) => {
          form.set('slug', followTitle(value.slug, value.name, name, record === null));
          form.set('name', name);
        }}
      />
      <SlugField entity="product" title={value.name} record={record} binding={form.text('slug')} />
      <TextAreaField
        {...form.text('summary')}
        label="Ringkasan"
        hint="Minimal 20 karakter agar dapat terbit."
        max={300}
        rows={3}
      />
      <div className="grid gap-5 md:grid-cols-2">
        <NumberField
          {...form.amount('priceIdr')}
          label="Harga (Rp)"
          hint="Kosongkan bila harga belum ditentukan."
          grouped
        />
        <NumberField {...form.count('sortOrder')} label="Urutan" hint="Angka kecil tampil dulu." />
      </div>
      <TextAreaField
        {...form.optional('deliveryNote')}
        label="Catatan pengiriman"
        hint="Contoh: berkas dikirim lewat email setelah pembayaran dikonfirmasi."
        max={300}
        rows={2}
      />
      <RichTextField
        name="body"
        label="Isi produk"
        entity="produk"
        value={value.body}
        errors={form.errorsOf('body')}
        onChange={(body) => {
          form.set('body', body);
        }}
      />
    </Fieldset>
  );
}

function ProductSeo({
  form,
  site,
}: FieldsProps<'product'> & Pick<EditorPageProps<'product'>, 'site'>) {
  return (
    <SeoFields
      form={narrowForm<SeoValues, ProductInput>(form)}
      site={site}
      path={publicPathFor('product', form.value.slug)}
      title={form.value.name}
      summary={form.value.summary}
      coverId={null}
      mediaEntity="produk"
    />
  );
}

export function ProductEditor(props: EditorPageProps<'product'>) {
  return (
    <ContentEditor
      {...props}
      entity="product"
      keepBackup
      titleOf={(value) => value.name}
      fields={ProductFields}
      seo={ProductSeo}
    />
  );
}
