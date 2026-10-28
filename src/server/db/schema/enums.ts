import { pgEnum } from 'drizzle-orm/pg-core';

export const contentStatus = pgEnum('content_status', ['draft', 'published', 'archived']);
export const serviceCategory = pgEnum('service_category', [
  'website',
  'aplikasi_android',
  'upload_play_store',
  'joki_koding',
]);
export const priceUnit = pgEnum('price_unit', [
  'per_project',
  'per_hour',
  'per_30_minutes',
  'per_integration',
  'per_page',
  'per_month',
]);
export const ownershipType = pgEnum('ownership_type', ['client', 'own', 'unknown']);
export const publicationPermission = pgEnum('publication_permission', [
  'none',
  'owner_confirmed',
  'client_written',
]);
export const consentStatus = pgEnum('consent_status', [
  'none',
  'requested',
  'granted',
  'withdrawn',
]);
export const testimonialSource = pgEnum('testimonial_source', [
  'chat_screenshot',
  'form',
  'video',
  'email',
]);
export const leadStatus = pgEnum('lead_status', [
  'new',
  'contacted',
  'quoted',
  'won',
  'lost',
  'spam',
]);
export const evidenceKind = pgEnum('evidence_kind', [
  'invoice',
  'contract',
  'chat',
  'screenshot',
  'certificate',
  'other',
]);
export const articleType = pgEnum('article_type', ['artikel', 'pilar']);
