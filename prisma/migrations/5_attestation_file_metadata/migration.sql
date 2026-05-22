ALTER TABLE "AttestationFile" ADD COLUMN "pccApprovedDate" TIMESTAMP(3);
ALTER TABLE "AttestationFile" ADD COLUMN "approveDate" TIMESTAMP(3);
ALTER TABLE "AttestationFile" ADD COLUMN "referenceNumber" TEXT;
ALTER TABLE "AttestationFile" ADD COLUMN "dispatchNumber" TEXT;

UPDATE "AttestationFile" AS af
SET
  "pccApprovedDate" = c."pccApprovedDate",
  "approveDate" = COALESCE(c."pccApprovedDate", af."uploadedAt"),
  "referenceNumber" = c."pccReferenceNumber",
  "dispatchNumber" = c."pccDispatchNumber"
FROM "Candidate" AS c
WHERE af."candidateId" = c.id
  AND c."pccApprovedDate" IS NOT NULL;
