ALTER TABLE "leads" ALTER COLUMN "whatsapp" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "consent_version" text;--> statement-breakpoint
ALTER TABLE "leads" ADD CONSTRAINT "leads_has_contact" CHECK ("leads"."whatsapp" is not null or "leads"."email" is not null);