CREATE TABLE "pledges" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"drive_for" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
