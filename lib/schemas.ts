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
  country: z.string().min(1, "Country is required"),
  fatherName: z.string().min(1, "Father name is required"),
  motherName: z.string().min(1, "Mother name is required"),
  passportNumber: z.string().min(1, "Passport number is required"),
  passportExpiryDate: z.string().min(1),
  notes: z.string().optional().nullable(),
});

export const statusUpdateSchema = z.object({
  aryanStatus: z.enum(["COMPLETED", "PENDING"]).optional(),
  pccStatus: z
    .enum(["COMPLETED", "PENDING", "HOLD", "INCOMPLETE_DOCUMENT"])
    .optional(),
  pccReason: z.string().optional().nullable(),
  pccReferenceNumber: z.string().optional().nullable(),
  pccDispatchNumber: z.string().optional().nullable(),
  attestationStatus: z
    .enum(["PENDING", "NOT_REQUIRED", "COMPLETED"])
    .optional(),
});

export const bulkStatusSchema = z.object({
  candidateIds: z.array(z.string()).min(1),
  aryanStatus: z.enum(["COMPLETED", "PENDING"]).optional(),
  attestationStatus: z
    .enum(["PENDING", "NOT_REQUIRED", "COMPLETED"])
    .optional(),
});

export const expenseSchema = z.object({
  particulars: z.string().min(1),
  rate: z.coerce.number().positive(),
  quantity: z.coerce.number().int().positive(),
  expenseDate: z.string().optional(),
});

export const settingsSchema = z.object({
  received_amount: z.coerce.number().min(0).optional(),
  aryan_completed_fee: z.coerce.number().min(0).optional(),
  attestation_completed_fee: z.coerce.number().min(0).optional(),
});

export const userSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6).optional(),
  role: z.enum(["ADMIN", "OPERATOR", "VIEWER"]),
});

export type CandidateInput = z.infer<typeof candidateSchema>;
export type StatusUpdateInput = z.infer<typeof statusUpdateSchema>;
export type ExpenseInput = z.infer<typeof expenseSchema>;
