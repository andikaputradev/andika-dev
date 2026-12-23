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
import { consentLabels, redactionChecklist, sourceLabels } from '@/features/testimonials/model';
import { ContentEditor } from '../editor/content-editor';
import type { EditorPageProps, FieldsProps } from '../editor/types';
import { MediaField } from '../media/media-field';

const ratings = [
  { value: '', label: 'Tanpa peringkat' },
  ...[5, 4, 3, 2, 1].map((stars) => ({ value: String(stars), label: `${stars} dari 5` })),
];

function TestimonialFields({ form, record, choices }: FieldsProps<'testimonial'>) {
  const { value } = form;
  const quoteEdited = record !== null && record.input.quote !== value.quote;
  const noteRequired = quoteEdited && record.input.consentStatus === 'granted';
  return (
    <>
      <Fieldset legend="Isi testimoni">
        <TextField {...form.text('authorName')} label="Nama" required max={120} />
        <div className="grid gap-5 md:grid-cols-2">
          <TextField {...form.optional('authorRole')} label="Peran" max={120} />
          <TextField {...form.optional('authorOrganization')} label="Organisasi" max={120} />
        </div>
        <TextAreaField
          {...form.text('quote')}
          label="Kutipan testimoni"
          hint="Salin apa adanya. Setelah disetujui, hanya ejaan yang boleh diperbaiki dan wajib dicatat di bawah."
          required
          max={1200}
          rows={5}
        />
        <TextAreaField
          {...form.optional('editNote')}
          label="Catatan penyuntingan"
          hint={
            noteRequired
              ? 'Kutipan yang sudah disetujui berubah. Jelaskan ejaan yang diperbaiki.'
              : 'Isi bila kutipan disunting dari teks aslinya.'
          }
          required={noteRequired}
          max={500}
          rows={2}
        />
        <div className="grid gap-5 md:grid-cols-3">
          <SelectField
            name="rating"
            value={value.rating === null ? '' : String(value.rating)}
            errors={form.errorsOf('rating')}
            label="Peringkat"
            hint="Isi hanya bila diberikan langsung oleh pemberi testimoni."
            options={ratings}
            onChange={(rating) => {
              form.set('rating', rating === '' ? null : Number(rating));
            }}
          />
          <SelectField
            {...form.optional('projectId')}
            label="Proyek terkait"
            options={[
              { value: '', label: 'Tidak dikaitkan' },
              ...choices.projects.map(({ id, title }) => ({ value: id, label: title })),
            ]}
          />
          <NumberField
            {...form.count('sortOrder')}
            label="Urutan"
            hint="Angka kecil tampil dulu."
          />
        </div>
      </Fieldset>
      <Fieldset legend="Bukti">
        <div className="grid gap-5 md:grid-cols-2">
          <SelectField
            name="sourceKind"
            value={value.sourceKind}
            errors={form.errorsOf('sourceKind')}
            label="Jenis sumber"
            options={optionsOf(sourceLabels)}
            onChange={(sourceKind) => {
              form.set('sourceKind', sourceKind);
            }}
          />
          <TextField
            {...form.optional('evidenceRef')}
            label="Rujukan arsip bukti"
            hint="Lokasi arsip asli di luar situs. Jangan tulis nomor telepon."
            max={300}
          />
        </div>
        <MediaField
          name="evidenceMediaId"
          value={value.evidenceMediaId}
          errors={form.errorsOf('evidenceMediaId')}
          onChange={(evidenceMediaId) => {
            form.set('evidenceMediaId', evidenceMediaId);
            form.set('redactionConfirmed', false);
          }}
          label="Gambar bukti"
          hint="Hanya unggah gambar yang data pribadinya sudah ditutup."
          entity="testimoni"
        />
        {value.sourceKind === 'chat_screenshot' || value.evidenceMediaId !== null ? (
          <div className="rounded-lg border-2 border-signal p-3">
            <ul className="list-disc ps-5 text-sm">
              {redactionChecklist.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <CheckboxField
              {...form.toggle('redactionConfirmed')}
              label="Semua butir redaksi di atas sudah saya periksa"
            />
          </div>
        ) : null}
      </Fieldset>
      <Fieldset
        legend="Persetujuan"
        hint="Testimoni tidak dapat terbit tanpa persetujuan, tanggal, dan catatannya."
      >
        <div className="grid gap-5 md:grid-cols-2">
          <SelectField
            name="consentStatus"
            value={value.consentStatus}
            errors={form.errorsOf('consentStatus')}
            label="Status persetujuan"
            options={optionsOf(consentLabels)}
            onChange={(consentStatus) => {
              form.set('consentStatus', consentStatus);
            }}
          />
          <TextField {...form.optional('consentDate')} label="Tanggal persetujuan" type="date" />
        </div>
        <TextField
          {...form.optional('consentScope')}
          label="Cakupan persetujuan"
          hint="Contoh: nama dan kutipan boleh tampil di situs."
          max={300}
        />
        <TextAreaField
          {...form.optional('consentNote')}
          label="Catatan persetujuan"
          hint="Bentuk persetujuan, misalnya pesan tertulis tanggal tertentu."
          max={1000}
          rows={3}
        />
      </Fieldset>
    </>
  );
}

export function TestimonialEditor(props: EditorPageProps<'testimonial'>) {
  return (
    <ContentEditor
      {...props}
      entity="testimonial"
      keepBackup={false}
      titleOf={(value) => `Testimoni ${value.authorName}`}
      fields={TestimonialFields}
    />
  );
}
