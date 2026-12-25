'use client';

import { Fieldset, optionsOf, SelectField, TextField } from '@/components/admin/fields';
import { deriveContent, suggestExcerpt } from '@/features/content/rich-text/derive';
import type { SeoValues } from '@/features/content/seo-input';
import { pageKindLabels } from '@/features/pages/model';
import type { PageInput } from '@/features/pages/schemas';
import { narrowForm } from '@/lib/form';
import { publicPathFor } from '@/lib/routes';
import { ContentEditor } from '../editor/content-editor';
import { SeoFields } from '../editor/seo-fields';
import { followTitle, SlugField } from '../editor/slug-field';
import type { EditorPageProps, FieldsProps } from '../editor/types';
import { RichTextField } from '../rich-text/rich-text-field';

function PageFields({ form, record }: FieldsProps<'page'>) {
  const { value } = form;
  return (
    <Fieldset legend="Informasi halaman">
      <TextField
        {...form.text('title')}
        label="Judul"
        required
        max={160}
        onChange={(title) => {
          form.set('slug', followTitle(value.slug, value.title, title, record === null));
          form.set('title', title);
        }}
      />
      <SlugField entity="page" title={value.title} record={record} binding={form.text('slug')} />
      <SelectField
        name="kind"
        value={value.kind}
        errors={form.errorsOf('kind')}
        label="Jenis halaman"
        options={optionsOf(pageKindLabels)}
        onChange={(kind) => {
          form.set('kind', kind);
        }}
      />
      <RichTextField
        name="body"
        label="Isi halaman"
        hint="Mulai dari H2. Judul halaman sudah menjadi H1."
        entity="situs"
        value={value.body}
        errors={form.errorsOf('body')}
        onChange={(body) => {
          form.set('body', body);
        }}
      />
    </Fieldset>
  );
}

function PageSeo({ form, site }: FieldsProps<'page'> & Pick<EditorPageProps<'page'>, 'site'>) {
  const { value } = form;
  return (
    <SeoFields
      form={narrowForm<SeoValues, PageInput>(form)}
      site={site}
      path={publicPathFor('page', value.slug)}
      title={value.title}
      summary={suggestExcerpt(deriveContent(value.body).plainText)}
      coverId={null}
      mediaEntity="situs"
    />
  );
}

export function PageEditor(props: EditorPageProps<'page'>) {
  return (
    <ContentEditor
      {...props}
      entity="page"
      keepBackup
      titleOf={(value) => value.title}
      fields={PageFields}
      seo={PageSeo}
    />
  );
}
