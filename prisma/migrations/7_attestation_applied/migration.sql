-- Add APPLIED to attestation workflow
ALTER TYPE "AttestationStatus" ADD VALUE 'APPLIED';

ALTER TABLE "Candidate" ADD COLUMN "attestationApproveDate" TIMESTAMP(3);
