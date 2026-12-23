import { boolean, text, uuid } from 'drizzle-orm/pg-core';
import { media } from './media';

export const seoColumns = () => ({
  seoTitle: text(),
  seoDescription: text(),
  canonicalUrl: text(),
  noindex: boolean().notNull().default(false),
  ogMediaId: uuid().references(() => media.id, { onDelete: 'restrict' }),
});
