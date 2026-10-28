CREATE TYPE "public"."article_type" AS ENUM('artikel', 'pilar');--> statement-breakpoint
CREATE TYPE "public"."consent_status" AS ENUM('none', 'requested', 'granted', 'withdrawn');--> statement-breakpoint
CREATE TYPE "public"."content_status" AS ENUM('draft', 'published', 'archived');--> statement-breakpoint
CREATE TYPE "public"."evidence_kind" AS ENUM('invoice', 'contract', 'chat', 'screenshot', 'certificate', 'other');--> statement-breakpoint
CREATE TYPE "public"."lead_status" AS ENUM('new', 'contacted', 'quoted', 'won', 'lost', 'spam');--> statement-breakpoint
CREATE TYPE "public"."ownership_type" AS ENUM('client', 'own', 'unknown');--> statement-breakpoint
CREATE TYPE "public"."price_unit" AS ENUM('per_project', 'per_hour', 'per_30_minutes', 'per_integration', 'per_page', 'per_month');--> statement-breakpoint
CREATE TYPE "public"."publication_permission" AS ENUM('none', 'owner_confirmed', 'client_written');--> statement-breakpoint
CREATE TYPE "public"."service_category" AS ENUM('website', 'aplikasi_android', 'upload_play_store', 'joki_koding');--> statement-breakpoint
CREATE TYPE "public"."testimonial_source" AS ENUM('chat_screenshot', 'form', 'video', 'email');--> statement-breakpoint
CREATE TABLE "articles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"type" "article_type" DEFAULT 'artikel' NOT NULL,
	"title" text NOT NULL,
	"excerpt" text NOT NULL,
	"body_markdown" text NOT NULL,
	"primary_keyword" text NOT NULL,
	"cluster" "service_category" NOT NULL,
	"author_name" text DEFAULT 'Wahyu Andika Putra' NOT NULL,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "articles_slug_format" CHECK ("articles"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
	CONSTRAINT "articles_published_has_date" CHECK ("articles"."status" <> 'published' or "articles"."published_at" is not null)
);
--> statement-breakpoint
CREATE TABLE "audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_id" text,
	"action" text NOT NULL,
	"entity" text NOT NULL,
	"entity_id" text,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"ip_hash" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "site_settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"updated_by" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "site_settings_key_format" CHECK ("site_settings"."key" ~ '^[a-z0-9_.]+$')
);
--> statement-breakpoint
CREATE TABLE "faqs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"question" text NOT NULL,
	"answer" text NOT NULL,
	"service_id" uuid,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "faqs_slug_format" CHECK ("faqs"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
	CONSTRAINT "faqs_question_length" CHECK (char_length("faqs"."question") between 5 and 300),
	CONSTRAINT "faqs_answer_length" CHECK (char_length("faqs"."answer") between 10 and 4000)
);
--> statement-breakpoint
CREATE TABLE "evidence_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"category" "service_category" NOT NULL,
	"kind" "evidence_kind" NOT NULL,
	"title" text NOT NULL,
	"client_ref" text,
	"occurred_on" date NOT NULL,
	"storage_ref" text,
	"verified_at" timestamp with time zone,
	"verified_by" text,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "evidence_records_verified_needs_actor" CHECK ("evidence_records"."verified_at" is null or "evidence_records"."verified_by" is not null)
);
--> statement-breakpoint
CREATE TABLE "leads" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"whatsapp" text NOT NULL,
	"email" text,
	"service_category" "service_category",
	"package_slug" text,
	"message" text NOT NULL,
	"budget_range" text,
	"purpose_statement" text,
	"consent_recorded_at" timestamp with time zone NOT NULL,
	"status" "lead_status" DEFAULT 'new' NOT NULL,
	"utm_source" text,
	"utm_medium" text,
	"utm_campaign" text,
	"ip_hash" text,
	"retain_until" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "leads_whatsapp_format" CHECK ("leads"."whatsapp" ~ '^62[0-9]{8,13}$'),
	CONSTRAINT "leads_coding_needs_purpose" CHECK ("leads"."service_category" is distinct from 'joki_koding' or ("leads"."purpose_statement" is not null and char_length("leads"."purpose_statement") >= 10)),
	CONSTRAINT "leads_message_length" CHECK (char_length("leads"."message") between 5 and 4000)
);
--> statement-breakpoint
CREATE TABLE "portfolio_projects" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"category_label" text NOT NULL,
	"service_category" "service_category" NOT NULL,
	"summary" text NOT NULL,
	"tech_stack" text[] DEFAULT '{}'::text[] NOT NULL,
	"source_url" text,
	"ownership_type" "ownership_type" DEFAULT 'unknown' NOT NULL,
	"publication_permission" "publication_permission" DEFAULT 'none' NOT NULL,
	"permission_recorded_at" timestamp with time zone,
	"permission_note" text,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"published_at" timestamp with time zone,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "portfolio_projects_slug_format" CHECK ("portfolio_projects"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
	CONSTRAINT "portfolio_projects_source_https" CHECK ("portfolio_projects"."source_url" is null or "portfolio_projects"."source_url" ~ '^https://'),
	CONSTRAINT "portfolio_projects_published_needs_permission" CHECK ("portfolio_projects"."status" <> 'published' or ("portfolio_projects"."publication_permission" <> 'none' and "portfolio_projects"."permission_recorded_at" is not null and "portfolio_projects"."published_at" is not null))
);
--> statement-breakpoint
CREATE TABLE "testimonials" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"author_name" text NOT NULL,
	"author_role" text,
	"quote" text NOT NULL,
	"project_id" uuid,
	"source_kind" "testimonial_source" NOT NULL,
	"evidence_ref" text,
	"consent_status" "consent_status" DEFAULT 'none' NOT NULL,
	"consent_recorded_at" timestamp with time zone,
	"consent_scope" text,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "testimonials_published_needs_consent" CHECK ("testimonials"."status" <> 'published' or ("testimonials"."consent_status" = 'granted' and "testimonials"."consent_recorded_at" is not null and "testimonials"."evidence_ref" is not null and "testimonials"."published_at" is not null)),
	CONSTRAINT "testimonials_quote_length" CHECK (char_length("testimonials"."quote") between 10 and 1200)
);
--> statement-breakpoint
CREATE TABLE "service_packages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"service_id" uuid NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"audience" text NOT NULL,
	"outcome" text NOT NULL,
	"includes" text[] DEFAULT '{}'::text[] NOT NULL,
	"duration_text" text,
	"price_min_idr" integer,
	"price_max_idr" integer,
	"price_unit" "price_unit" DEFAULT 'per_project' NOT NULL,
	"price_on_request" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "service_packages_slug_format" CHECK ("service_packages"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
	CONSTRAINT "service_packages_price_range" CHECK (("service_packages"."price_min_idr" is null or "service_packages"."price_min_idr" >= 0) and ("service_packages"."price_max_idr" is null or "service_packages"."price_min_idr" is not null) and ("service_packages"."price_max_idr" is null or "service_packages"."price_max_idr" >= "service_packages"."price_min_idr")),
	CONSTRAINT "service_packages_on_request_no_price" CHECK ("service_packages"."price_on_request" = false or ("service_packages"."price_min_idr" is null and "service_packages"."price_max_idr" is null)),
	CONSTRAINT "service_packages_includes_max_six" CHECK (cardinality("service_packages"."includes") <= 6)
);
--> statement-breakpoint
CREATE TABLE "services" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"category" "service_category" NOT NULL,
	"name" text NOT NULL,
	"summary" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "services_slug_format" CHECK ("services"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);
--> statement-breakpoint
ALTER TABLE "faqs" ADD CONSTRAINT "faqs_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_project_id_portfolio_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."portfolio_projects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_packages" ADD CONSTRAINT "service_packages_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "articles_slug_active_uidx" ON "articles" USING btree ("slug") WHERE "articles"."deleted_at" is null;--> statement-breakpoint
CREATE INDEX "articles_status_published_idx" ON "articles" USING btree ("status","published_at");--> statement-breakpoint
CREATE INDEX "audit_logs_entity_idx" ON "audit_logs" USING btree ("entity","entity_id");--> statement-breakpoint
CREATE INDEX "audit_logs_created_idx" ON "audit_logs" USING btree ("created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "faqs_slug_active_uidx" ON "faqs" USING btree ("slug") WHERE "faqs"."deleted_at" is null;--> statement-breakpoint
CREATE INDEX "faqs_status_sort_idx" ON "faqs" USING btree ("status","sort_order");--> statement-breakpoint
CREATE INDEX "evidence_records_category_idx" ON "evidence_records" USING btree ("category","verified_at");--> statement-breakpoint
CREATE INDEX "leads_status_created_idx" ON "leads" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "leads_retain_until_idx" ON "leads" USING btree ("retain_until");--> statement-breakpoint
CREATE UNIQUE INDEX "portfolio_projects_slug_active_uidx" ON "portfolio_projects" USING btree ("slug") WHERE "portfolio_projects"."deleted_at" is null;--> statement-breakpoint
CREATE INDEX "portfolio_projects_status_idx" ON "portfolio_projects" USING btree ("status","sort_order");--> statement-breakpoint
CREATE INDEX "testimonials_status_idx" ON "testimonials" USING btree ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "service_packages_slug_active_uidx" ON "service_packages" USING btree ("service_id","slug") WHERE "service_packages"."deleted_at" is null;--> statement-breakpoint
CREATE INDEX "service_packages_service_idx" ON "service_packages" USING btree ("service_id","sort_order");--> statement-breakpoint
CREATE UNIQUE INDEX "services_slug_active_uidx" ON "services" USING btree ("slug") WHERE "services"."deleted_at" is null;--> statement-breakpoint
CREATE UNIQUE INDEX "services_category_active_uidx" ON "services" USING btree ("category") WHERE "services"."deleted_at" is null;--> statement-breakpoint
CREATE INDEX "services_status_sort_idx" ON "services" USING btree ("status","sort_order");