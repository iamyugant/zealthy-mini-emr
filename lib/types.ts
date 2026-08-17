export type RepeatSchedule = "none" | "weekly" | "biweekly" | "monthly";
export type RefillSchedule = "none" | "monthly" | "quarterly";

export interface Patient {
  id: number;
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  createdAt: string;
}

export interface PatientWithCounts extends Patient {
  appointmentCount: number;
  prescriptionCount: number;
}

export interface Appointment {
  id: number;
  patientId: number;
  provider: string;
  startsAt: string;
  repeatSchedule: RepeatSchedule;
  endsAt: string | null;
  notes: string;
}

export interface Prescription {
  id: number;
  patientId: number;
  medication: string;
  dosage: string;
  quantity: number;
  refillOn: string;
  refillSchedule: RefillSchedule;
  endsAt: string | null;
  instructions: string;
}

export interface ScheduledOccurrence<T> {
  item: T;
  occursAt: Date;
}
