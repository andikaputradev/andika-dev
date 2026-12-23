CREATE TABLE "search_submissions" (
	"path" text PRIMARY KEY NOT NULL,
	"last_modified" timestamp with time zone,
	"submitted_at" timestamp with time zone NOT NULL,
	CONSTRAINT "search_submissions_path_format" CHECK ("search_submissions"."path" like '/%')
);
