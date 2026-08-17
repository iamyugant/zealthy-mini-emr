import { z } from "zod";

const optionalDate = z.union([z.literal(""), z.iso.date()]).optional();

export const patientSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().toLowerCase(),
  phone: z.string().trim().max(30).default(""),
  dateOfBirth: optionalDate,
  password: z.union([z.literal(""), z.string().min(8).max(100)]).optional(),
});

export const appointmentSchema = z.object({
  provider: z.string().trim().min(2).max(100),
  startsAt: z.iso.datetime({ local: true }),
  repeatSchedule: z.enum(["none", "weekly", "biweekly", "monthly"]),
  endsAt: z.union([z.literal(""), z.iso.datetime({ local: true })]).optional(),
  notes: z.string().trim().max(500).default(""),
});

export const prescriptionSchema = z.object({
  medication: z.string().trim().min(1).max(100),
  dosage: z.string().trim().min(1).max(50),
  quantity: z.coerce.number().int().positive().max(1000),
  refillOn: z.iso.date(),
  refillSchedule: z.enum(["none", "monthly", "quarterly"]),
  endsAt: optionalDate,
  instructions: z.string().trim().max(500).default(""),
});
