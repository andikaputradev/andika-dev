import { pgEnum } from 'drizzle-orm/pg-core';

export const contentStatus = pgEnum('content_status', [
  'draft',
  'scheduled',
  'published',
  'archived',
]);
export const serviceCategory = pgEnum('service_category', [
  'website',
  'aplikasi_android',
  'upload_play_store',
  'joki_koding',
  'keamanan_siber',
  'web3_blockchain',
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

export const mediaResourceType = pgEnum('media_resource_type', ['image', 'video']);
export const mediaIntentStatus = pgEnum('media_intent_status', [
  'issued',
  'consumed',
  'failed',
  'orphaned',
]);
export const redirectSource = pgEnum('redirect_source', ['manual', 'slug_change', 'import']);
export const jobStatus = pgEnum('job_status', ['running', 'succeeded', 'failed']);
export const pageKind = pgEnum('page_kind', [
  'about',
  'privacy',
  'terms',
  'accessibility',
  'other',
]);
export const outboxChannel = pgEnum('outbox_channel', ['email', 'telegram']);
export const outboxStatus = pgEnum('outbox_status', ['pending', 'sent', 'failed']);
export const webVitalMetric = pgEnum('web_vital_metric', ['LCP', 'INP', 'CLS']);
export const webVitalRating = pgEnum('web_vital_rating', ['good', 'needs_improvement', 'poor']);
