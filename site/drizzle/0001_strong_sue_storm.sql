CREATE TABLE "icons" (
	"name" text PRIMARY KEY NOT NULL,
	"icon_key" text NOT NULL,
	"icon_dark_key" text,
	"wide" boolean NOT NULL,
	"url" text,
	"dark_url" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "icons_url_idx" ON "icons" USING btree ("url");