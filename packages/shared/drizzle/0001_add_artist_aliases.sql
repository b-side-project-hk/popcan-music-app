CREATE TABLE "curated"."artist_aliases" (
	"name" text PRIMARY KEY NOT NULL,
	"artist_id" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "curated"."artist_aliases" ADD CONSTRAINT "artist_aliases_artist_id_artists_id_fk" FOREIGN KEY ("artist_id") REFERENCES "curated"."artists"("id") ON DELETE no action ON UPDATE no action;