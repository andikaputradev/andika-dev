CREATE TYPE "public"."job_status" AS ENUM('running', 'succeeded', 'failed');--> statement-breakpoint
CREATE TYPE "public"."media_intent_status" AS ENUM('issued', 'consumed', 'failed', 'orphaned');--> statement-breakpoint
CREATE TYPE "public"."media_resource_type" AS ENUM('image', 'video');--> statement-breakpoint
CREATE TYPE "public"."redirect_source" AS ENUM('manual', 'slug_change', 'import');--> statement-breakpoint
ALTER TYPE "public"."content_status" ADD VALUE 'scheduled' BEFORE 'published';--> statement-breakpoint
CREATE TABLE "article_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "article_categories_slug_format" CHECK ("article_categories"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
--> statement-breakpoint
CREATE TABLE "article_tag_links" (
	"article_id" uuid NOT NULL,
	"tag_id" uuid NOT NULL,
	CONSTRAINT "article_tag_links_article_id_tag_id_pk" PRIMARY KEY("article_id","tag_id")
);
--> statement-breakpoint
CREATE TABLE "article_tags" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "article_tags_slug_format" CHECK ("article_tags"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
--> statement-breakpoint
CREATE TABLE "media" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"provider" text DEFAULT 'cloudinary' NOT NULL,
	"public_id" text NOT NULL,
	"asset_id" text,
	"resource_type" "media_resource_type" NOT NULL,
	"delivery_type" text DEFAULT 'upload' NOT NULL,
	"cld_version" bigint NOT NULL,
	"format" text NOT NULL,
	"bytes" integer NOT NULL,
	"width" integer,
	"height" integer,
	"duration_seconds" numeric(10, 2),
	"display_name" text NOT NULL,
	"alt_text" text,
	"caption" text,
	"credit" text,
	"is_decorative" boolean DEFAULT false NOT NULL,
	"blur_data_url" text,
	"etag" text,
	"version" integer DEFAULT 1 NOT NULL,
	"uploaded_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	"purge_failed_at" timestamp with time zone,
	"purge_attempts" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "media_bytes_positive" CHECK ("media"."bytes" > 0),
	CONSTRAINT "media_alt_required" CHECK ("media"."resource_type" <> 'image' or "media"."is_decorative" or char_length(btrim(coalesce("media"."alt_text", ''))) > 0),
	CONSTRAINT "media_alt_length" CHECK ("media"."alt_text" is null or char_length("media"."alt_text") <= 300),
	CONSTRAINT "media_delivery_type_upload" CHECK ("media"."delivery_type" = 'upload')
);
--> statement-breakpoint
CREATE TABLE "media_upload_intents" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"public_id" text NOT NULL,
	"kind" "media_resource_type" NOT NULL,
	"env" text NOT NULL,
	"entity" text NOT NULL,
	"display_name" text NOT NULL,
	"created_by" text NOT NULL,
	"session_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"consumed_at" timestamp with time zone,
	"status" "media_intent_status" DEFAULT 'issued' NOT NULL,
	"max_bytes" integer NOT NULL,
	"allowed_formats" text[] NOT NULL,
	CONSTRAINT "media_upload_intents_env" CHECK ("media_upload_intents"."env" in ('production', 'staging', 'local'))
);
--> statement-breakpoint
CREATE TABLE "media_usages" (
	"entity_type" text NOT NULL,
	"entity_id" text NOT NULL,
	"media_id" uuid NOT NULL,
	"field" text NOT NULL,
	CONSTRAINT "media_usages_entity_type_entity_id_media_id_field_pk" PRIMARY KEY("entity_type","entity_id","media_id","field")
);
--> statement-breakpoint
CREATE TABLE "content_revisions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"entity_type" text NOT NULL,
	"entity_id" text NOT NULL,
	"version" integer NOT NULL,
	"snapshot" jsonb NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "job_runs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"job" text NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	"locked_until" timestamp with time zone NOT NULL,
	"status" "job_status" DEFAULT 'running' NOT NULL,
	"counts" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"error" text
);
--> statement-breakpoint
CREATE TABLE "lead_notes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lead_id" uuid NOT NULL,
	"note" text NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "lead_notes_length" CHECK (char_length("lead_notes"."note") between 1 and 2000)
);
--> statement-breakpoint
CREATE TABLE "rate_limits" (
	"key" text NOT NULL,
	"window_start" timestamp with time zone NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "rate_limits_key_window_start_pk" PRIMARY KEY("key","window_start")
);
--> statement-breakpoint
CREATE TABLE "redirects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"from_path" text NOT NULL,
	"to_path" text,
	"status_code" integer DEFAULT 301 NOT NULL,
	"source" "redirect_source" DEFAULT 'manual' NOT NULL,
	"created_by" text NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "redirects_from_path_format" CHECK ("redirects"."from_path" ~ '^/[^/?#]' and "redirects"."from_path" !~ '[?#]'),
	CONSTRAINT "redirects_status" CHECK ("redirects"."status_code" in (301, 302, 307, 308, 410)),
	CONSTRAINT "redirects_gone_no_target" CHECK (("redirects"."status_code" = 410) = ("redirects"."to_path" is null)),
	CONSTRAINT "redirects_not_self" CHECK ("redirects"."to_path" is null or "redirects"."to_path" <> "redirects"."from_path")
);
--> statement-breakpoint
CREATE TABLE "portfolio_gallery" (
	"project_id" uuid NOT NULL,
	"media_id" uuid NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "portfolio_gallery_project_id_media_id_pk" PRIMARY KEY("project_id","media_id")
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"summary" text DEFAULT '' NOT NULL,
	"body_json" jsonb,
	"price_idr" integer,
	"delivery_note" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"seo_title" text,
	"seo_description" text,
	"canonical_url" text,
	"noindex" boolean DEFAULT false NOT NULL,
	"og_media_id" uuid,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"published_at" timestamp with time zone,
	"version" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "products_slug_format" CHECK ("products"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
	CONSTRAINT "products_price_nonnegative" CHECK ("products"."price_idr" is null or "products"."price_idr" >= 0),
	CONSTRAINT "products_public_has_date" CHECK ("products"."status" in ('draft', 'archived') or "products"."published_at" is not null)
);
--> statement-breakpoint
ALTER TABLE "articles" DROP CONSTRAINT "articles_published_has_date";--> statement-breakpoint
ALTER TABLE "portfolio_projects" DROP CONSTRAINT "portfolio_projects_published_needs_permission";--> statement-breakpoint
ALTER TABLE "testimonials" DROP CONSTRAINT "testimonials_published_needs_consent";--> statement-breakpoint
DROP INDEX "services_category_active_uidx";--> statement-breakpoint
ALTER TABLE "articles" ALTER COLUMN "excerpt" SET DEFAULT '';--> statement-breakpoint
ALTER TABLE "articles" ALTER COLUMN "body_markdown" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "articles" ALTER COLUMN "primary_keyword" SET DEFAULT '';--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "body_json" jsonb;--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "word_count" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "reading_minutes" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "cover_media_id" uuid;--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "category_id" uuid;--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "seo_title" text;--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "seo_description" text;--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "canonical_url" text;--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "noindex" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "og_media_id" uuid;--> statement-breakpoint
ALTER TABLE "articles" ADD COLUMN "version" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "version" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "faqs" ADD COLUMN "answer_json" jsonb;--> statement-breakpoint
ALTER TABLE "faqs" ADD COLUMN "group_label" text DEFAULT 'Umum' NOT NULL;--> statement-breakpoint
ALTER TABLE "faqs" ADD COLUMN "published_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "faqs" ADD COLUMN "version" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "portfolio_projects" ADD COLUMN "problem" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "portfolio_projects" ADD COLUMN "solution" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "portfolio_projects" ADD COLUMN "results" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "portfolio_projects" ADD COLUMN "live_url" text;--> statement-breakpoint
ALTER TABLE "portfolio_projects" ADD COLUMN "service_id" uuid;--> statement-breakpoint
ALTER TABLE "portfolio_projects" ADD COLUMN "cover_media_id" uuid;--> statement-breakpoint
ALTER TABLE "portfolio_projects" ADD COLUMN "client_name" text;--> statement-breakpoint
ALTER TABLE "portfolio_projects" ADD COLUMN "client_display_consent" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "portfolio_projects" ADD COLUMN "client_consent_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "portfolio_projects" ADD COLUMN "client_consent_note" text;--> statement-breakpoint
ALTER TABLE "portfolio_projects" ADD COLUMN "seo_title" text;--> statement-breakpoint
ALTER TABLE "portfolio_projects" ADD COLUMN "seo_description" text;--> statement-breakpoint
ALTER TABLE "portfolio_projects" ADD COLUMN "canonical_url" text;--> statement-breakpoint
ALTER TABLE "portfolio_projects" ADD COLUMN "noindex" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "portfolio_projects" ADD COLUMN "og_media_id" uuid;--> statement-breakpoint
ALTER TABLE "portfolio_projects" ADD COLUMN "version" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "testimonials" ADD COLUMN "author_organization" text;--> statement-breakpoint
ALTER TABLE "testimonials" ADD COLUMN "evidence_media_id" uuid;--> statement-breakpoint
ALTER TABLE "testimonials" ADD COLUMN "redaction_confirmed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "testimonials" ADD COLUMN "rating" smallint;--> statement-breakpoint
ALTER TABLE "testimonials" ADD COLUMN "edit_note" text;--> statement-breakpoint
ALTER TABLE "testimonials" ADD COLUMN "sort_order" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "testimonials" ADD COLUMN "consent_note" text;--> statement-breakpoint
ALTER TABLE "testimonials" ADD COLUMN "version" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "service_packages" ADD COLUMN "features" jsonb;--> statement-breakpoint
ALTER TABLE "service_packages" ADD COLUMN "revision_count" integer;--> statement-breakpoint
ALTER TABLE "service_packages" ADD COLUMN "is_featured" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "service_packages" ADD COLUMN "version" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "services" ADD COLUMN "body_json" jsonb;--> statement-breakpoint
ALTER TABLE "services" ADD COLUMN "seo_title" text;--> statement-breakpoint
ALTER TABLE "services" ADD COLUMN "seo_description" text;--> statement-breakpoint
ALTER TABLE "services" ADD COLUMN "canonical_url" text;--> statement-breakpoint
ALTER TABLE "services" ADD COLUMN "noindex" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "services" ADD COLUMN "og_media_id" uuid;--> statement-breakpoint
ALTER TABLE "services" ADD COLUMN "published_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "services" ADD COLUMN "version" integer DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE "article_tag_links" ADD CONSTRAINT "article_tag_links_article_id_articles_id_fk" FOREIGN KEY ("article_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "article_tag_links" ADD CONSTRAINT "article_tag_links_tag_id_article_tags_id_fk" FOREIGN KEY ("tag_id") REFERENCES "public"."article_tags"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "media_usages" ADD CONSTRAINT "media_usages_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lead_notes" ADD CONSTRAINT "lead_notes_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolio_gallery" ADD CONSTRAINT "portfolio_gallery_project_id_portfolio_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."portfolio_projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolio_gallery" ADD CONSTRAINT "portfolio_gallery_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_og_media_id_media_id_fk" FOREIGN KEY ("og_media_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "article_categories_slug_uidx" ON "article_categories" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "article_categories_name_uidx" ON "article_categories" USING btree (lower("name"));--> statement-breakpoint
CREATE INDEX "article_tag_links_tag_idx" ON "article_tag_links" USING btree ("tag_id");--> statement-breakpoint
CREATE UNIQUE INDEX "article_tags_slug_uidx" ON "article_tags" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "media_public_id_uidx" ON "media" USING btree ("public_id");--> statement-breakpoint
CREATE INDEX "media_deleted_at_idx" ON "media" USING btree ("deleted_at");--> statement-breakpoint
CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "media_upload_intents_public_id_uidx" ON "media_upload_intents" USING btree ("public_id");--> statement-breakpoint
CREATE INDEX "media_upload_intents_expires_idx" ON "media_upload_intents" USING btree ("expires_at");--> statement-breakpoint
CREATE INDEX "media_usages_media_idx" ON "media_usages" USING btree ("media_id");--> statement-breakpoint
CREATE INDEX "content_revisions_entity_idx" ON "content_revisions" USING btree ("entity_type","entity_id","version" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "job_runs_job_started_idx" ON "job_runs" USING btree ("job","started_at" DESC NULLS LAST);--> statement-breakpoint
CREATE UNIQUE INDEX "job_runs_one_running_uidx" ON "job_runs" USING btree ("job") WHERE "job_runs"."status" = 'running';--> statement-breakpoint
CREATE INDEX "lead_notes_lead_idx" ON "lead_notes" USING btree ("lead_id","created_at");--> statement-breakpoint
CREATE INDEX "rate_limits_window_idx" ON "rate_limits" USING btree ("window_start");--> statement-breakpoint
CREATE UNIQUE INDEX "redirects_from_path_uidx" ON "redirects" USING btree ("from_path");--> statement-breakpoint
CREATE INDEX "redirects_to_path_idx" ON "redirects" USING btree ("to_path");--> statement-breakpoint
CREATE INDEX "portfolio_gallery_order_idx" ON "portfolio_gallery" USING btree ("project_id","sort_order");--> statement-breakpoint
CREATE UNIQUE INDEX "products_slug_active_uidx" ON "products" USING btree ("slug") WHERE "products"."deleted_at" is null;--> statement-breakpoint
CREATE INDEX "products_status_idx" ON "products" USING btree ("status","published_at");--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_cover_media_id_media_id_fk" FOREIGN KEY ("cover_media_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_category_id_article_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."article_categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_og_media_id_media_id_fk" FOREIGN KEY ("og_media_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolio_projects" ADD CONSTRAINT "portfolio_projects_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolio_projects" ADD CONSTRAINT "portfolio_projects_cover_media_id_media_id_fk" FOREIGN KEY ("cover_media_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolio_projects" ADD CONSTRAINT "portfolio_projects_og_media_id_media_id_fk" FOREIGN KEY ("og_media_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_evidence_media_id_media_id_fk" FOREIGN KEY ("evidence_media_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "services" ADD CONSTRAINT "services_og_media_id_media_id_fk" FOREIGN KEY ("og_media_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "articles_category_idx" ON "articles" USING btree ("category_id");--> statement-breakpoint
CREATE UNIQUE INDEX "service_packages_featured_uidx" ON "service_packages" USING btree ("service_id") WHERE "service_packages"."is_featured" and "service_packages"."deleted_at" is null;--> statement-breakpoint
CREATE INDEX "services_category_idx" ON "services" USING btree ("category");--> statement-breakpoint
UPDATE "services" SET "published_at" = "created_at" WHERE "status" = 'published' AND "published_at" IS NULL;--> statement-breakpoint
UPDATE "faqs" SET "published_at" = "created_at" WHERE "status" = 'published' AND "published_at" IS NULL;--> statement-breakpoint
UPDATE "service_packages" SET "features" = coalesce((SELECT jsonb_agg(jsonb_build_object('text', item, 'included', true)) FROM unnest("includes") AS item), '[]'::jsonb) WHERE "features" IS NULL;--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_published_has_date" CHECK ("articles"."status" in ('draft', 'archived') or "articles"."published_at" is not null);--> statement-breakpoint
ALTER TABLE "faqs" ADD CONSTRAINT "faqs_public_has_date" CHECK ("faqs"."status" in ('draft', 'archived') or "faqs"."published_at" is not null);--> statement-breakpoint
ALTER TABLE "portfolio_projects" ADD CONSTRAINT "portfolio_projects_live_https" CHECK ("portfolio_projects"."live_url" is null or "portfolio_projects"."live_url" ~ '^https://');--> statement-breakpoint
ALTER TABLE "portfolio_projects" ADD CONSTRAINT "portfolio_projects_client_name_consent" CHECK (not "portfolio_projects"."client_display_consent" or ("portfolio_projects"."client_name" is not null and "portfolio_projects"."client_consent_at" is not null and "portfolio_projects"."client_consent_note" is not null));--> statement-breakpoint
ALTER TABLE "portfolio_projects" ADD CONSTRAINT "portfolio_projects_published_needs_permission" CHECK ("portfolio_projects"."status" in ('draft', 'archived') or ("portfolio_projects"."publication_permission" <> 'none' and "portfolio_projects"."permission_recorded_at" is not null and "portfolio_projects"."published_at" is not null));--> statement-breakpoint
ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_rating_range" CHECK ("testimonials"."rating" is null or "testimonials"."rating" between 1 and 5);--> statement-breakpoint
ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_evidence_needs_redaction" CHECK ("testimonials"."evidence_media_id" is null or "testimonials"."redaction_confirmed_at" is not null);--> statement-breakpoint
ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_published_needs_consent" CHECK ("testimonials"."status" in ('draft', 'archived') or ("testimonials"."consent_status" = 'granted' and "testimonials"."consent_recorded_at" is not null and "testimonials"."evidence_ref" is not null and "testimonials"."published_at" is not null));--> statement-breakpoint
ALTER TABLE "service_packages" ADD CONSTRAINT "service_packages_status" CHECK ("service_packages"."status" in ('draft', 'published', 'archived'));--> statement-breakpoint
ALTER TABLE "service_packages" ADD CONSTRAINT "service_packages_revisions" CHECK ("service_packages"."revision_count" is null or "service_packages"."revision_count" between 0 and 99);--> statement-breakpoint
ALTER TABLE "services" ADD CONSTRAINT "services_public_has_date" CHECK ("services"."status" in ('draft', 'archived') or "services"."published_at" is not null);