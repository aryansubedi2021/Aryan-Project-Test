"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { candidateSchema, type CandidateInput } from "@/lib/schemas";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

type Props = {
  defaultValues?: Partial<CandidateInput>;
  onSubmit: (data: CandidateInput) => Promise<void>;
  submitLabel?: string;
  disabled?: boolean;
};

export function CandidateForm({
  defaultValues,
  onSubmit,
  submitLabel = "Save",
  disabled,
}: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CandidateInput>({
    resolver: zodResolver(candidateSchema),
    defaultValues: {
      name: "",
      mobile: "",
      country: "",
      fatherName: "",
      motherName: "",
      passportNumber: "",
      passportExpiryDate: "",
      notes: "",
      ...defaultValues,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-2xl">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" error={errors.name?.message}>
          <Input {...register("name")} disabled={disabled} />
        </Field>
        <Field label="Mobile" error={errors.mobile?.message}>
          <Input type="number" {...register("mobile")} disabled={disabled} />
        </Field>
        <Field label="Country" error={errors.country?.message}>
          <Input {...register("country")} disabled={disabled} />
        </Field>
        <Field label="Passport number" error={errors.passportNumber?.message}>
          <Input {...register("passportNumber")} disabled={disabled} />
        </Field>
        <Field label="Father name" error={errors.fatherName?.message}>
          <Input {...register("fatherName")} disabled={disabled} />
        </Field>
        <Field label="Mother name" error={errors.motherName?.message}>
          <Input {...register("motherName")} disabled={disabled} />
        </Field>
        <Field
          label="Passport expiry"
          error={errors.passportExpiryDate?.message}
        >
          <Input
            type="date"
            {...register("passportExpiryDate")}
            disabled={disabled}
          />
        </Field>
      </div>
      <Field label="Notes" error={errors.notes?.message}>
        <Textarea {...register("notes")} disabled={disabled} rows={3} />
      </Field>
      <Button type="submit" disabled={disabled || isSubmitting}>
        {isSubmitting ? "Saving…" : submitLabel}
      </Button>
    </form>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
