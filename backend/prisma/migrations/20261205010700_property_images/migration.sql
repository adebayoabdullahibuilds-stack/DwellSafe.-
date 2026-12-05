CREATE TYPE "property_room_type" AS ENUM (
    'living_room',
    'bedroom',
    'kitchen',
    'bathroom',
    'toilet',
    'compound',
    'exterior',
    'other'
);

CREATE TABLE "property_images" (
    "id" UUID NOT NULL,
    "property_id" UUID NOT NULL,
    "url" TEXT NOT NULL,
    "thumb_url" TEXT NOT NULL,
    "room_type" "property_room_type" NOT NULL,
    "label" VARCHAR(200),
    "position" INTEGER NOT NULL DEFAULT 0,
    "is_cover" BOOLEAN NOT NULL DEFAULT false,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "property_images_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "property_images_property_id_position_idx" ON "property_images"("property_id", "position");

ALTER TABLE "property_images"
ADD CONSTRAINT "property_images_property_id_fkey"
FOREIGN KEY ("property_id") REFERENCES "PropertyListing"("id")
ON DELETE CASCADE ON UPDATE CASCADE;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'PropertyListing'
          AND column_name = 'image'
    ) THEN
        EXECUTE $backfill$
            INSERT INTO "property_images" (
                "id", "property_id", "url", "thumb_url", "room_type",
                "label", "position", "is_cover", "verified", "created_at"
            )
            SELECT
                gen_random_uuid(),
                "id",
                "image",
                "image",
                'other',
                NULL,
                0,
                TRUE,
                FALSE,
                COALESCE("createdAt", CURRENT_TIMESTAMP)
            FROM "PropertyListing"
            WHERE "image" IS NOT NULL AND btrim("image") <> ''
        $backfill$;
    END IF;
END
$$;
