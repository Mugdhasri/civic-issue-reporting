CREATE TABLE "reports" (
	"id" text PRIMARY KEY,
	"owner_id" text NOT NULL,
	"category" text NOT NULL,
	"description" text NOT NULL,
	"location" text NOT NULL,
	"latitude" double precision NOT NULL,
	"longitude" double precision NOT NULL,
	"photo_url" text NOT NULL,
	"status" text DEFAULT 'Submitted' NOT NULL,
	"priority" text DEFAULT 'Standard' NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"after_photo_url" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
