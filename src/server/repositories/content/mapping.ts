import type { ContentStatus } from '@/features/content/entities';
import { richTextSchema, type RichTextProfile } from '@/features/content/rich-text/schema';
import { docFromText } from '@/features/content/rich-text/transform';
import { emptyDoc, type RichTextDoc } from '@/features/content/rich-text/types';
import type { SeoValues } from '@/features/content/seo-input';
import type { DbExecutor, WriteTx } from '@/server/db/types';

export interface PersistState {
  status: ContentStatus;
  publishedAt: Date | null;
}

export interface ContentMapper<Input> {
  load: (db: DbExecutor, id: string) => Promise<Input | undefined>;
  insert: (tx: WriteTx, input: Input, state: PersistState, now: Date) => Promise<string>;
  update: (tx: WriteTx, id: string, input: Input, state: PersistState, now: Date) => Promise<void>;
}

const schemas = { full: richTextSchema('full'), limited: richTextSchema('limited') };

export function readDoc(
  value: unknown,
  profile: RichTextProfile,
  fallbackText?: string,
): RichTextDoc {
  if (value === null || value === undefined) {
    return fallbackText === undefined ? emptyDoc : docFromText(fallbackText);
  }
  const parsed = schemas[profile].safeParse(value);
  if (!parsed.success) {
    throw new Error('Isi teks kaya tersimpan tidak lagi valid');
  }
  return parsed.data;
}

export function pickSeo(row: SeoValues): SeoValues {
  return {
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    canonicalUrl: row.canonicalUrl,
    noindex: row.noindex,
    ogMediaId: row.ogMediaId,
  };
}

export function toDateOnly(value: Date | null): string | null {
  return value === null ? null : value.toISOString().slice(0, 10);
}

export function fromDateOnly(value: string | null): Date | null {
  return value === null ? null : new Date(`${value}T00:00:00.000Z`);
}

export function firstRow<T>(rows: T[]): T {
  const row = rows[0];
  if (row === undefined) {
    throw new Error('Penyisipan tidak mengembalikan baris');
  }
  return row;
}
