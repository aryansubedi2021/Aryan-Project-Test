import { z } from "zod";

const numericString = z
  .string()
  .regex(/^\d+$/, "Must contain digits only");

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const candidateSchema = z.object({
  name: z.string().min(1, "Name is required"),
  mobile: numericString.min(10, "Mobile must be at least 10 digits"),
  email: z.string().email("Valid email is required"),
  emailPassword: z.string().min(1, "Email password is required"),
  countryId: z.string().min(1, "Country is required"),
  passportNumber: z.string().min(1, "Passport number is required"),
  passportExpiryDate: z.string().min(1),
  notes: z.string().optional().nullable(),
});

export const countrySchema = z.object({
  name: z.string().min(1, "Country name is required").max(100),
});

export const statusUpdateSchema = z.object({
  aryanStatus: z.enum(["COMPLETED", "PENDING"]).optional(),
  pccStatus: z
    .enum(["COMPLETED", "PENDING", "HOLD", "INCOMPLETE_DOCUMENT"])
    .optional(),
  pccReason: z.string().optional().nullable(),
  attestationStatus: z
    .enum(["PENDING", "NOT_REQUIRED", "APPLIED", "COMPLETED"])
    .optional(),
  pccApprovedDate: z.string().optional(),
  approveDate: z.string().optional(),
  referenceNumber: z.string().optional(),
  dispatchNumber: z.string().optional(),
});

export const attestationApplySchema = z.object({
  pccApprovedDate: z.string().min(1, "PCC approved date is required"),
  approveDate: z.string().min(1, "Approve date is required"),
  referenceNumber: z.string().min(1, "Reference number is required"),
  dispatchNumber: z.string().min(1, "Dispatch number is required"),
});

export const attestationUploadSchema = z.object({
  pccApprovedDate: z.string().optional(),
  approveDate: z.string().optional(),
  referenceNumber: z.string().optional(),
  dispatchNumber: z.string().optional(),
});

export const bulkStatusSchema = z.object({
  candidateIds: z.array(z.string()).min(1),
  aryanStatus: z.enum(["COMPLETED", "PENDING"]).optional(),
  attestationStatus: z
    .enum(["PENDING", "NOT_REQUIRED", "APPLIED", "COMPLETED"])
    .optional(),
});

export const receivedMoneySchema = z.object({
  amount: z.coerce.number().positive("Amount must be greater than 0"),
  receivedDate: z.string().min(1, "Received date is required"),
  notes: z.string().optional().nullable(),
});

export const userSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6).optional(),
  role: z.enum(["ADMIN", "OPERATOR", "VIEWER"]),
});

export type CandidateInput = z.infer<typeof candidateSchema>;
export type CountryInput = z.infer<typeof countrySchema>;
export type StatusUpdateInput = z.infer<typeof statusUpdateSchema>;
export type AttestationApplyInput = z.infer<typeof attestationApplySchema>;
export type AttestationUploadInput = z.infer<typeof attestationUploadSchema>;
export type ReceivedMoneyInput = z.infer<typeof receivedMoneySchema>;
