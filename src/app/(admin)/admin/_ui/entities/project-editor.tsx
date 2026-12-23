'use client';

import {
  CheckboxField,
  Fieldset,
  NumberField,
  optionsOf,
  SelectField,
  TextAreaField,
  TextField,
} from '@/components/admin/fields';
import { serviceCategoryLabels } from '@/features/content/entities';
import type { SeoValues } from '@/features/content/seo-input';
import { ownershipLabels, permissionLabels } from '@/features/projects/model';
import type { ProjectInput } from '@/features/projects/schemas';
import { narrowForm } from '@/lib/form';
import { publicPathFor } from '@/lib/routes';
import { ChipsField } from '../editor/chips-field';
import { ContentEditor } from '../editor/content-editor';
import { RowsField } from '../editor/rows-field';
import { SeoFields } from '../editor/seo-fields';
import { followTitle, SlugField } from '../editor/slug-field';
import type { EditorPageProps, FieldsProps } from '../editor/types';
import { GalleryField, MediaField } from '../media/media-field';

function cleanName(value: string): string {
  return value.replace(/\s+/g, ' ').trim().slice(0, 40);
}

function ProjectFields({ form, record, choices }: FieldsProps<'project'>) {
  const { value } = form;
  return (
    <>
      <Fieldset legend="Informasi proyek">
        <TextField
          {...form.text('title')}
          label="Judul"
          required
          max={120}
          onChange={(title) => {
            form.set('slug', followTitle(value.slug, value.title, title, record === null));
            form.set('title', title);
          }}
        />
        <SlugField
          entity="project"
          title={value.title}
          record={record}
          binding={form.text('slug')}
        />
        <div className="grid gap-5 md:grid-cols-2">
          <TextField
            {...form.text('categoryLabel')}
            label="Kategori proyek"
            hint="Contoh: Sistem pendaftaran."
            required
            max={80}
          />
          <SelectField
            name="serviceCategory"
            value={value.serviceCategory}
            errors={form.errorsOf('serviceCategory')}
            label="Jenis layanan"
            options={optionsOf(serviceCategoryLabels)}
            onChange={(next) => {
              form.set('serviceCategory', next);
            }}
          />
          <SelectField
            {...form.optional('serviceId')}
            label="Layanan terkait"
            options={[
              { value: '', label: 'Tidak dikaitkan' },
              ...choices.services.map(({ id, title }) => ({ value: id, label: title })),
            ]}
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
          hint="Minimal 100 karakter agar dapat terbit."
          max={600}
          rows={4}
        />
        <TextAreaField {...form.text('problem')} label="Masalah" max={3000} rows={5} />
        <TextAreaField {...form.text('solution')} label="Solusi" max={3000} rows={5} />
        <ChipsField
          name="techStack"
          label="Teknologi"
          hint="Tekan Enter atau koma untuk menambah."
          value={value.techStack}
          errors={form.errorsOf('techStack')}
          suggestions={choices.technologies}
          normalize={cleanName}
          max={20}
          onChange={(techStack) => {
            form.set('techStack', techStack);
          }}
        />
        <TextField
          {...form.optional('liveUrl')}
          label="Alamat situs hasil"
          type="url"
          hint="Harus diawali https."
        />
      </Fieldset>
      <Fieldset
        legend="Hasil"
        hint="Setiap angka wajib punya catatan sumber. Tanpa sumber, proyek tidak dapat terbit."
      >
        <RowsField
          name="results"
          label="Hasil"
          noun="hasil"
          max={8}
          rows={value.results}
          errors={form.errorsOf('results')}
          create={() => ({ label: '', value: '', sourceNote: '' })}
          nameOf={(item, index) => (item.label === '' ? `hasil ${index + 1}` : item.label)}
          onChange={(results) => {
            form.set('results', results);
          }}
        >
          {(index) => {
            const item = form.item('results', index);
            return (
              <div className="grid gap-4 md:grid-cols-2">
                <TextField {...item.text('label')} label="Label hasil" required max={120} />
                <TextField {...item.text('value')} label="Nilai" required max={80} />
                <TextField
                  {...item.text('sourceNote')}
                  label="Catatan sumber"
                  hint="Tampil di bawah angka pada halaman publik. Contoh: laporan PageSpeed 12 Maret 2026."
                  max={300}
                  className="md:col-span-2"
                />
              </div>
            );
          }}
        </RowsField>
      </Fieldset>
      <Fieldset legend="Gambar">
        <MediaField
          name="coverMediaId"
          value={value.coverMediaId}
          errors={form.errorsOf('coverMediaId')}
          onChange={(coverMediaId) => {
            form.set('coverMediaId', coverMediaId);
          }}
          label="Gambar sampul"
          hint="Wajib punya teks alternatif agar dapat terbit."
          entity="portofolio"
        />
        <GalleryField
          name="gallery"
          value={value.gallery}
          errors={form.errorsOf('gallery')}
          onChange={(gallery) => {
            form.set('gallery', gallery);
          }}
          label="Galeri"
          hint="Minimal satu gambar agar dapat terbit. Urutan di sini adalah urutan tampil."
          entity="portofolio"
        />
      </Fieldset>
      <Fieldset
        legend="Klien dan izin"
        hint="Tanpa izin nama, situs menampilkan proyek sebagai anonim."
      >
        <TextField {...form.optional('clientName')} label="Nama klien" max={120} />
        <CheckboxField
          {...form.toggle('clientDisplayConsent')}
          label="Klien mengizinkan namanya tampil"
        />
        {value.clientDisplayConsent ? (
          <div className="grid gap-5 md:grid-cols-2">
            <TextField
              {...form.optional('clientConsentDate')}
              label="Tanggal izin nama"
              type="date"
              required
            />
            <TextAreaField
              {...form.optional('clientConsentNote')}
              label="Catatan izin nama"
              hint="Bentuk dan cakupan izin."
              required
              max={500}
              rows={2}
            />
          </div>
        ) : null}
        <div className="grid gap-5 md:grid-cols-2">
          <SelectField
            name="ownershipType"
            value={value.ownershipType}
            errors={form.errorsOf('ownershipType')}
            label="Kepemilikan"
            options={optionsOf(ownershipLabels)}
            onChange={(next) => {
              form.set('ownershipType', next);
            }}
          />
          <SelectField
            name="publicationPermission"
            value={value.publicationPermission}
            errors={form.errorsOf('publicationPermission')}
            label="Izin publikasi"
            options={optionsOf(permissionLabels)}
            onChange={(next) => {
              form.set('publicationPermission', next);
            }}
          />
          <TextField
            {...form.optional('permissionDate')}
            label="Tanggal izin publikasi"
            type="date"
          />
          <TextField
            {...form.optional('sourceUrl')}
            label="Alamat sumber"
            type="url"
            hint="Hanya untuk catatan internal."
          />
        </div>
        <TextAreaField
          {...form.optional('permissionNote')}
          label="Catatan izin publikasi"
          max={500}
          rows={2}
        />
      </Fieldset>
    </>
  );
}

function ProjectSeo({
  form,
  site,
}: FieldsProps<'project'> & Pick<EditorPageProps<'project'>, 'site'>) {
  return (
    <SeoFields
      form={narrowForm<SeoValues, ProjectInput>(form)}
      site={site}
      path={publicPathFor('project', form.value.slug)}
      title={form.value.title}
      summary={form.value.summary}
      coverId={form.value.coverMediaId}
      mediaEntity="portofolio"
    />
  );
}

export function ProjectEditor(props: EditorPageProps<'project'>) {
  return (
    <ContentEditor
      {...props}
      entity="project"
      keepBackup
      titleOf={(value) => value.title}
      fields={ProjectFields}
      seo={ProjectSeo}
    />
  );
}
