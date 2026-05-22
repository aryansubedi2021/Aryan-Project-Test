export type AttestationFileRow = {
  id: string;
  filename: string;
  filepath: string;
  pccApprovedDate: string | null;
  approveDate: string | null;
  referenceNumber: string | null;
  dispatchNumber: string | null;
  uploadedAt: string;
  uploadedBy: string;
};
