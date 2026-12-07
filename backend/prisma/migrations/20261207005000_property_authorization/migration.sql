CREATE TYPE "PropertyAgentPermission" AS ENUM (
    'READ',
    'UPDATE',
    'DELETE',
    'CREATE_LISTING',
    'MANAGE_LISTING'
);

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM "PropertyListing"
        WHERE "landlordId" IS NULL
    ) THEN
        RAISE EXCEPTION 'Cannot enforce property ownership: ownerless PropertyListing rows exist';
    END IF;
END
$$;

ALTER TABLE "PropertyListing"
ALTER COLUMN "landlordId" SET NOT NULL;

ALTER TABLE "PropertyAgentAuthorization"
ADD COLUMN "permissions" "PropertyAgentPermission"[] NOT NULL DEFAULT ARRAY[]::"PropertyAgentPermission"[];

CREATE UNIQUE INDEX "PropertyAgentAuthorization_propertyId_agentUserId_key"
ON "PropertyAgentAuthorization"("propertyId", "agentUserId");
