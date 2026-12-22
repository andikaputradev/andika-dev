'use client';

import Link from 'next/link';
import {
  Fieldset,
  optionsOf,
  SelectField,
  TextAreaField,
  TextField,
} from '@/components/admin/fields';
import { Button } from '@/components/ui/button';
import type { ArticleInput } from '@/features/articles/schemas';
import { serviceCategoryLabels } from '@/features/content/entities';
import { deriveContent, suggestExcerpt } from '@/features/content/rich-text/derive';
import type { SeoValues } from '@/features/content/seo-input';
import { narrowForm } from '@/lib/form';
import { publicPathFor } from '@/lib/routes';
import { ChipsField } from '../editor/chips-field';
import { ContentEditor } from '../editor/content-editor';
import { SeoFields } from '../editor/seo-fields';
import { followTitle, SlugField } from '../editor/slug-field';
import type { EditorPageProps, FieldsProps } from '../editor/types';
import { MediaField } from '../media/media-field';
import { RichTextField } from '../rich-text/rich-text-field';

const typeLabels: Record<ArticleInput['type'], string> = {
  artikel: 'Artikel biasa',
  pilar: 'Artikel pilar',
};

function cleanTag(value: string): string {
  return value.normalize('NFKC').replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 40);
}

function ArticleFields({ form, record, choices }: FieldsProps<'article'>) {
  const { value } = form;
  const { headings, plainText } = deriveContent(value.body);
  const contents = headings.filter((heading) => heading.level < 4);
  return (
    <>
      <Fieldset legend="Informasi artikel">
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
        <SlugField
          entity="article"
          title={value.title}
          record={record}
          binding={form.text('slug')}
        />
        <MediaField
          name="coverMediaId"
          value={value.coverMediaId}
          errors={form.errorsOf('coverMediaId')}
          onChange={(coverMediaId) => {
            form.set('coverMediaId', coverMediaId);
          }}
          label="Gambar sampul"
          hint="Wajib punya teks alternatif agar dapat terbit."
          entity="artikel"
        />
        <RichTextField
          name="body"
          label="Isi artikel"
          hint="Mulai dari H2. Judul artikel sudah menjadi H1."
          entity="artikel"
          value={value.body}
          errors={form.errorsOf('body')}
          onChange={(body) => {
            form.set('body', body);
          }}
        />
        {contents.length === 0 ? null : (
          <details>
            <summary className="min-h-9 cursor-pointer content-center font-semibold">
              Daftar isi otomatis ({contents.length})
            </summary>
            <ol className="grid gap-1 pt-2 text-sm">
              {contents.map((heading) => (
                <li key={heading.id} className={heading.level === 3 ? 'ps-4' : undefined}>
                  {heading.text} <span className="text-ink-muted">#{heading.id}</span>
                </li>
              ))}
            </ol>
          </details>
        )}
        <div className="grid gap-2">
          <TextAreaField
            {...form.text('excerpt')}
            label="Kutipan"
            hint="Tampil di daftar artikel. Bila kosong, diambil dari awal isi."
            max={320}
            rows={3}
          />
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="justify-self-start"
            disabled={plainText === ''}
            onClick={() => {
              form.set('excerpt', suggestExcerpt(plainText));
            }}
          >
            Buat kutipan dari isi
          </Button>
        </div>
      </Fieldset>
      <Fieldset legend="Pengelompokan">
        <div className="grid gap-5 md:grid-cols-2">
          <SelectField
            {...form.optional('categoryId')}
            label="Kategori"
            hint={
              <>
                Wajib agar dapat terbit.{' '}
                <Link href={'/admin/artikel/kategori'}>Kelola kategori</Link>
              </>
            }
            options={[
              { value: '', label: 'Pilih kategori' },
              ...choices.categories.map(({ id, title }) => ({ value: id, label: title })),
            ]}
          />
          <SelectField
            name="cluster"
            value={value.cluster}
            errors={form.errorsOf('cluster')}
            label="Klaster layanan"
            options={optionsOf(serviceCategoryLabels)}
            onChange={(cluster) => {
              form.set('cluster', cluster);
            }}
          />
          <SelectField
            name="type"
            value={value.type}
            errors={form.errorsOf('type')}
            label="Jenis artikel"
            options={optionsOf(typeLabels)}
            onChange={(type) => {
              form.set('type', type);
            }}
          />
          <TextField {...form.text('primaryKeyword')} label="Kata kunci utama" max={120} />
        </div>
        <ChipsField
          name="tags"
          label="Tag"
          hint="Tekan Enter atau koma untuk menambah. Huruf besar diseragamkan otomatis."
          value={value.tags}
          errors={form.errorsOf('tags')}
          suggestions={choices.tags}
          normalize={cleanTag}
          max={15}
          onChange={(tags) => {
            form.set('tags', tags);
          }}
        />
        <TextField {...form.text('authorName')} label="Penulis" required max={120} />
      </Fieldset>
    </>
  );
}

function ArticleSeo({
  form,
  site,
}: FieldsProps<'article'> & Pick<EditorPageProps<'article'>, 'site'>) {
  const { value } = form;
  return (
    <SeoFields
      form={narrowForm<SeoValues, ArticleInput>(form)}
      site={site}
      path={publicPathFor('article', value.slug)}
      title={value.title}
      summary={value.excerpt}
      coverId={value.coverMediaId}
      mediaEntity="artikel"
    />
  );
}

export function ArticleEditor(props: EditorPageProps<'article'>) {
  return (
    <ContentEditor
      {...props}
      entity="article"
      keepBackup
      titleOf={(value) => value.title}
      fields={ArticleFields}
      seo={ArticleSeo}
    />
  );
}
