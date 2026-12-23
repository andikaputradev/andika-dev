CREATE TYPE "public"."outbox_channel" AS ENUM('email', 'telegram');--> statement-breakpoint
CREATE TYPE "public"."outbox_status" AS ENUM('pending', 'sent', 'failed');--> statement-breakpoint
CREATE TYPE "public"."page_kind" AS ENUM('about', 'privacy', 'terms', 'accessibility', 'other');--> statement-breakpoint
CREATE TYPE "public"."web_vital_metric" AS ENUM('LCP', 'INP', 'CLS');--> statement-breakpoint
CREATE TYPE "public"."web_vital_rating" AS ENUM('good', 'needs_improvement', 'poor');--> statement-breakpoint
CREATE TABLE "analytics_events_daily" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"day" date NOT NULL,
	"event" text NOT NULL,
	"path" text NOT NULL,
	"service" text,
	"source" text,
	"device" text NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "analytics_events_daily_key" UNIQUE NULLS NOT DISTINCT("day","event","path","service","source","device"),
	CONSTRAINT "analytics_events_daily_count_positive" CHECK ("analytics_events_daily"."count" >= 0)
);
--> statement-breakpoint
CREATE TABLE "web_vitals_daily" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"day" date NOT NULL,
	"metric" "web_vital_metric" NOT NULL,
	"template" text NOT NULL,
	"rating" "web_vital_rating" NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	"sum_value" double precision DEFAULT 0 NOT NULL,
	CONSTRAINT "web_vitals_daily_key" UNIQUE("day","metric","template","rating"),
	CONSTRAINT "web_vitals_daily_count_positive" CHECK ("web_vitals_daily"."count" >= 0)
);
--> statement-breakpoint
CREATE TABLE "lead_outbox" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lead_id" uuid NOT NULL,
	"channel" "outbox_channel" NOT NULL,
	"status" "outbox_status" DEFAULT 'pending' NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"next_attempt_at" timestamp with time zone DEFAULT now() NOT NULL,
	"last_error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"sent_at" timestamp with time zone,
	CONSTRAINT "lead_outbox_attempts_positive" CHECK ("lead_outbox"."attempts" >= 0),
	CONSTRAINT "lead_outbox_sent_has_date" CHECK (("lead_outbox"."status" = 'sent') = ("lead_outbox"."sent_at" is not null))
);
--> statement-breakpoint
CREATE TABLE "pages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"kind" "page_kind" DEFAULT 'other' NOT NULL,
	"title" text NOT NULL,
	"body_json" jsonb,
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
	CONSTRAINT "pages_slug_format" CHECK ("pages"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
	CONSTRAINT "pages_published_has_date" CHECK ("pages"."status" in ('draft', 'archived') or "pages"."published_at" is not null)
);
--> statement-breakpoint
ALTER TABLE "services" ADD COLUMN "headline" text;--> statement-breakpoint
ALTER TABLE "lead_outbox" ADD CONSTRAINT "lead_outbox_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pages" ADD CONSTRAINT "pages_og_media_id_media_id_fk" FOREIGN KEY ("og_media_id") REFERENCES "public"."media"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "analytics_events_daily_event_day_idx" ON "analytics_events_daily" USING btree ("event","day");--> statement-breakpoint
CREATE UNIQUE INDEX "lead_outbox_lead_channel_uidx" ON "lead_outbox" USING btree ("lead_id","channel");--> statement-breakpoint
CREATE INDEX "lead_outbox_status_next_idx" ON "lead_outbox" USING btree ("status","next_attempt_at");--> statement-breakpoint
CREATE UNIQUE INDEX "pages_slug_active_uidx" ON "pages" USING btree ("slug") WHERE "pages"."deleted_at" is null;--> statement-breakpoint
CREATE INDEX "pages_status_published_idx" ON "pages" USING btree ("status","published_at");