-- Step 1: Add new columns safely
ALTER TABLE "UserVisaApplication"
ADD COLUMN "contactedById" UUID,
ADD COLUMN "isContacted" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "updatedAt" TIMESTAMP(3);

-- Step 2: Convert `type` column from enum to text (or whatever it is currently)
ALTER TABLE "UserVisaApplication"
ALTER COLUMN "type" TYPE TEXT USING "type"::text;

-- Step 3: Backfill updatedAt for existing rows
UPDATE "UserVisaApplication"
SET "updatedAt" = NOW()
WHERE "updatedAt" IS NULL;

-- Step 4: Make updatedAt required
ALTER TABLE "UserVisaApplication"
ALTER COLUMN "updatedAt" SET NOT NULL;

-- Step 5: Ensure type is NOT NULL
ALTER TABLE "UserVisaApplication"
ALTER COLUMN "type" SET NOT NULL;

-- Step 6: Add FK constraint
ALTER TABLE "UserVisaApplication"
ADD CONSTRAINT "UserVisaApplication_contactedById_fkey"
FOREIGN KEY ("contactedById") REFERENCES "tbl_users"("uuid")
ON DELETE SET NULL ON UPDATE CASCADE;
