import { sql } from 'drizzle-orm';
import {
  bigint,
  boolean,
  check,
  index,
  integer,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';
import { createdAt, deletedAt, primaryId, updatedAt, version } from './columns';
import { mediaIntentStatus, mediaResourceType } from './enums';

export const media = pgTable(
  'media',
  {
    id: primaryId(),
    provider: text().notNull().default('cloudinary'),
    publicId: text().notNull(),
    assetId: text(),
    resourceType: mediaResourceType().notNull(),
    deliveryType: text().notNull().default('upload'),
    cldVersion: bigint({ mode: 'number' }).notNull(),
    format: text().notNull(),
    bytes: integer().notNull(),
    width: integer(),
    height: integer(),
    durationSeconds: numeric({ precision: 10, scale: 2, mode: 'number' }),
    displayName: text().notNull(),
    altText: text(),
    caption: text(),
    credit: text(),
    isDecorative: boolean().notNull().default(false),
    blurDataUrl: text(),
    etag: text(),
    version: version(),
    uploadedBy: text(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
    purgeFailedAt: timestamp({ withTimezone: true }),
    purgeAttempts: integer().notNull().default(0),
  },
  (t) => [
    uniqueIndex('media_public_id_uidx').on(t.publicId),
    index('media_deleted_at_idx').on(t.deletedAt),
    index('media_created_at_idx').on(t.createdAt),
    check('media_bytes_positive', sql`${t.bytes} > 0`),
    check(
      'media_alt_required',
      sql`${t.resourceType} <> 'image' or ${t.isDecorative} or char_length(btrim(coalesce(${t.altText}, ''))) > 0`,
    ),
    check('media_alt_length', sql`${t.altText} is null or char_length(${t.altText}) <= 300`),
    check('media_delivery_type_upload', sql`${t.deliveryType} = 'upload'`),
  ],
);

export const mediaUploadIntents = pgTable(
  'media_upload_intents',
  {
    id: primaryId(),
    publicId: text().notNull(),
    kind: mediaResourceType().notNull(),
    env: text().notNull(),
    entity: text().notNull(),
    displayName: text().notNull(),
    createdBy: text().notNull(),
    sessionId: text().notNull(),
    createdAt: createdAt(),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    consumedAt: timestamp({ withTimezone: true }),
    status: mediaIntentStatus().notNull().default('issued'),
    maxBytes: integer().notNull(),
    allowedFormats: text().array().notNull(),
  },
  (t) => [
    uniqueIndex('media_upload_intents_public_id_uidx').on(t.publicId),
    index('media_upload_intents_expires_idx').on(t.expiresAt),
    check('media_upload_intents_env', sql`${t.env} in ('production', 'staging', 'local')`),
  ],
);

export const mediaUsages = pgTable(
  'media_usages',
  {
    entityType: text().notNull(),
    entityId: text().notNull(),
    mediaId: uuid()
      .notNull()
      .references(() => media.id, { onDelete: 'restrict' }),
    field: text().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.entityType, t.entityId, t.mediaId, t.field] }),
    index('media_usages_media_idx').on(t.mediaId),
  ],
);
