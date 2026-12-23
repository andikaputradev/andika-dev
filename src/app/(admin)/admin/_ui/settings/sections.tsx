'use client';

import {
  CheckboxField,
  NumberField,
  optionsOf,
  SelectField,
  TextAreaField,
  TextField,
} from '@/components/admin/fields';
import { serviceCategoryLabels } from '@/features/content/entities';
import type { MediaDto } from '@/features/media/model';
import { businessSchemaTypeLabels, socialHosts } from '@/features/settings/model';
import type { SettingKey, SettingValues } from '@/features/settings/registry';
import { slugify } from '@/lib/slug';
import { RowsField } from '../editor/rows-field';
import { MediaLibraryProvider } from '../media/media-context';
import { MediaField } from '../media/media-field';
import { SettingForm, type SettingRevision } from './setting-form';

interface SectionProps<Key extends SettingKey> {
  initial: SettingValues[Key];
  version: number;
  revisions: readonly SettingRevision[];
}

export function BrandSection(props: SectionProps<'brand'>) {
  return (
    <SettingForm settingKey="brand" {...props}>
      {(form) => (
        <>
          <TextField {...form.text('name')} label="Nama bisnis" required max={80} />
          <TextField {...form.text('owner')} label="Pemilik" required max={120} />
          <TextField {...form.optional('tagline')} label="Slogan" max={160} />
          <TextField
            {...form.text('logo')}
            label="Logo"
            required
            hint="Path berkas pada /brand. Berkas logo diganti lewat repositori."
          />
        </>
      )}
    </SettingForm>
  );
}

export function ContactSection(props: SectionProps<'contact'>) {
  return (
    <SettingForm settingKey="contact" {...props}>
      {(form) => (
        <>
          <TextField
            {...form.text('whatsapp')}
            label="Nomor WhatsApp"
            required
            inputMode="tel"
            hint="Boleh diawali 0, 62, atau +62. Disimpan sebagai 62."
          />
          <TextField {...form.text('email')} label="Email" type="email" required />
          <TextField {...form.text('domicile')} label="Domisili" required max={160} />
          <TextField {...form.text('serviceArea')} label="Area layanan" required max={200} />
          <TextAreaField
            {...form.optional('address')}
            label="Alamat"
            hint="Kosongkan bila tidak menerima tamu di alamat fisik."
            max={300}
            rows={3}
          />
        </>
      )}
    </SettingForm>
  );
}

export function SocialSection(props: SectionProps<'social'>) {
  return (
    <SettingForm settingKey="social" {...props}>
      {(form) => (
        <RowsField
          name="links"
          label="Tautan sosial"
          noun="tautan"
          max={10}
          rows={form.value.links}
          errors={form.errorsOf('links')}
          create={() => ({ label: '', url: '' })}
          nameOf={(item, index) => (item.label === '' ? `tautan ${index + 1}` : item.label)}
          onChange={(links) => {
            form.set('links', links);
          }}
        >
          {(index) => {
            const item = form.item('links', index);
            return (
              <div className="grid gap-4 md:grid-cols-2">
                <TextField {...item.text('label')} label="Label" required max={40} />
                <TextField
                  {...item.text('url')}
                  label="Alamat"
                  type="url"
                  required
                  hint={`Hanya https pada ${socialHosts.join(', ')}.`}
                />
              </div>
            );
          }}
        </RowsField>
      )}
    </SettingForm>
  );
}

export function TemplatesSection(props: SectionProps<'whatsapp_templates'>) {
  return (
    <SettingForm settingKey="whatsapp_templates" {...props}>
      {(form) => (
        <RowsField
          name="items"
          label="Templat pesan"
          noun="templat"
          max={20}
          rows={form.value.items}
          errors={form.errorsOf('items')}
          create={() => ({ key: '', label: '', serviceCategory: null, message: '' })}
          nameOf={(item, index) => (item.label === '' ? `templat ${index + 1}` : item.label)}
          onChange={(items) => {
            form.set('items', items);
          }}
        >
          {(index) => {
            const item = form.item('items', index);
            return (
              <div className="grid gap-4 md:grid-cols-2">
                <TextField
                  {...item.text('label')}
                  label="Label"
                  required
                  max={60}
                  onChange={(label) => {
                    if (item.value.key === '' || item.value.key === slugify(item.value.label)) {
                      item.set('key', slugify(label));
                    }
                    item.set('label', label);
                  }}
                />
                <TextField
                  {...item.text('key')}
                  label="Kunci"
                  required
                  max={40}
                  hint="Dipakai tombol ajakan. Mengubahnya memutus tombol yang sudah memakai kunci lama."
                />
                <SelectField
                  name={item.path('serviceCategory')}
                  label="Untuk layanan"
                  value={item.value.serviceCategory ?? ''}
                  errors={item.errorsOf('serviceCategory')}
                  options={[
                    { value: '', label: 'Semua layanan' },
                    ...optionsOf(serviceCategoryLabels),
                  ]}
                  onChange={(value) => {
                    item.set('serviceCategory', value === '' ? null : value);
                  }}
                />
                <TextAreaField
                  {...item.text('message')}
                  label="Pesan"
                  required
                  max={500}
                  rows={3}
                  className="md:col-span-2"
                />
              </div>
            );
          }}
        </RowsField>
      )}
    </SettingForm>
  );
}

export function SeoDefaultsSection({
  media,
  videoEnabled,
  ...props
}: SectionProps<'seo_defaults'> & { media: readonly MediaDto[]; videoEnabled: boolean }) {
  return (
    <MediaLibraryProvider initial={media} videoEnabled={videoEnabled}>
      <SettingForm settingKey="seo_defaults" {...props}>
        {(form) => (
          <>
            <TextField
              {...form.optional('titleSuffix')}
              label="Akhiran judul"
              hint="Ditambahkan di belakang judul halaman yang tidak punya judul SEO sendiri."
              max={60}
            />
            <TextAreaField
              {...form.optional('description')}
              label="Deskripsi bawaan"
              hint="Dipakai halaman tanpa deskripsi sendiri."
              max={320}
              rows={3}
            />
            <MediaField
              name="ogMediaId"
              value={form.value.ogMediaId}
              errors={form.errorsOf('ogMediaId')}
              onChange={(ogMediaId) => {
                form.set('ogMediaId', ogMediaId);
              }}
              label="Gambar berbagi bawaan"
              hint="Kosongkan supaya tiap halaman memakai kartu dari judulnya. Ukuran yang disarankan 1200 x 630 piksel."
              entity="situs"
            />
          </>
        )}
      </SettingForm>
    </MediaLibraryProvider>
  );
}

export function PublicationSection(props: SectionProps<'publication'>) {
  return (
    <SettingForm settingKey="publication" {...props}>
      {(form) => (
        <>
          <NumberField
            {...form.count('portfolioMinProjects')}
            label="Jumlah minimum contoh pekerjaan"
            hint="Halaman Portofolio dan modulnya di beranda baru tampil setelah jumlah ini tercapai."
          />
          <NumberField
            {...form.count('testimonialsMinItems')}
            label="Jumlah minimum testimoni"
            hint="Halaman Testimoni dan modulnya di beranda baru tampil setelah jumlah ini tercapai."
          />
          <CheckboxField
            {...form.toggle('publicAddressVisible')}
            label="Tampilkan alamat fisik di situs"
          />
          <SelectField
            name="businessSchemaType"
            value={form.value.businessSchemaType}
            errors={form.errorsOf('businessSchemaType')}
            label="Jenis usaha pada data terstruktur"
            hint="Jasa profesional hanya boleh dipilih bila alamat fisik ditampilkan."
            options={optionsOf(businessSchemaTypeLabels)}
            onChange={(type) => {
              form.set('businessSchemaType', type);
            }}
          />
        </>
      )}
    </SettingForm>
  );
}
