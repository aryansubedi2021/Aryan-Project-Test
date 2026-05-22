-- Create Country master table
CREATE TABLE "Country" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Country_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Country_name_key" ON "Country"("name");

-- Seed default countries
INSERT INTO "Country" ("id", "name", "createdAt") VALUES
  ('country_uae', 'UAE', CURRENT_TIMESTAMP),
  ('country_saudi', 'Saudi Arabia', CURRENT_TIMESTAMP),
  ('country_qatar', 'Qatar', CURRENT_TIMESTAMP),
  ('country_kuwait', 'Kuwait', CURRENT_TIMESTAMP),
  ('country_oman', 'Oman', CURRENT_TIMESTAMP),
  ('country_bahrain', 'Bahrain', CURRENT_TIMESTAMP);

-- Add new candidate columns
ALTER TABLE "Candidate" ADD COLUMN "email" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Candidate" ADD COLUMN "emailPassword" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Candidate" ADD COLUMN "countryId" TEXT;

-- Map existing country text to Country master (if any rows exist)
UPDATE "Candidate" c
SET "countryId" = co."id"
FROM "Country" co
WHERE c."country" = co."name";

-- Default unmapped to UAE
UPDATE "Candidate"
SET "countryId" = 'country_uae'
WHERE "countryId" IS NULL;

ALTER TABLE "Candidate" ALTER COLUMN "countryId" SET NOT NULL;

-- Drop old columns
ALTER TABLE "Candidate" DROP COLUMN "fatherName";
ALTER TABLE "Candidate" DROP COLUMN "motherName";
ALTER TABLE "Candidate" DROP COLUMN "country";

CREATE INDEX "Candidate_countryId_idx" ON "Candidate"("countryId");

ALTER TABLE "Candidate" ADD CONSTRAINT "Candidate_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "Country"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
