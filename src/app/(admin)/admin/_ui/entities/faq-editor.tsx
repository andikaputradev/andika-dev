'use client';

import { Fieldset, NumberField, SelectField, TextField } from '@/components/admin/fields';
import { ContentEditor } from '../editor/content-editor';
import { followTitle, SlugField } from '../editor/slug-field';
import type { EditorPageProps, FieldsProps } from '../editor/types';
import { RichTextField } from '../rich-text/rich-text-field';

const GROUP_LIST = 'daftar-kelompok-faq';

function FaqFields({ form, record, choices }: FieldsProps<'faq'>) {
  const { value } = form;
  return (
    <Fieldset legend="Pertanyaan dan jawaban">
      <TextField
        {...form.text('question')}
        label="Pertanyaan"
        hint="Akhiri dengan tanda tanya."
        required
        max={300}
        onChange={(question) => {
          form.set('slug', followTitle(value.slug, value.question, question, record === null));
          form.set('question', question);
        }}
      />
      <SlugField entity="faq" title={value.question} record={record} binding={form.text('slug')} />
      <RichTextField
        name="answer"
        label="Jawaban"
        hint="Paragraf, daftar, dan tautan. Antara 10 dan 4000 karakter."
        required
        profile="limited"
        placeholder="Tulis jawaban"
        entity="umum"
        value={value.answer}
        errors={form.errorsOf('answer')}
        onChange={(answer) => {
          form.set('answer', answer);
        }}
      />
      <div className="grid gap-5 md:grid-cols-3">
        <TextField
          {...form.text('groupLabel')}
          label="Kelompok"
          required
          max={60}
          list={GROUP_LIST}
        />
        <SelectField
          {...form.optional('serviceId')}
          label="Berlaku untuk"
          options={[
            { value: '', label: 'Semua layanan (global)' },
            ...choices.services.map(({ id, title }) => ({ value: id, label: title })),
          ]}
        />
        <NumberField {...form.count('sortOrder')} label="Urutan" hint="Angka kecil tampil dulu." />
      </div>
      <datalist id={GROUP_LIST}>
        {choices.faqGroups.map((group) => (
          <option key={group} value={group} />
        ))}
      </datalist>
    </Fieldset>
  );
}

export function FaqEditor(props: EditorPageProps<'faq'>) {
  return (
    <ContentEditor
      {...props}
      entity="faq"
      keepBackup
      titleOf={(value) => value.question}
      fields={FaqFields}
    />
  );
}
