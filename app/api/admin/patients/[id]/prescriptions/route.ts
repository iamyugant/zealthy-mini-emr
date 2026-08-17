import { NextResponse } from "next/server";
import { createPrescription, getPatient } from "@/lib/db";
import { prescriptionSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: value } = await params;
  const patientId = Number(value);
  if (!getPatient(patientId)) return NextResponse.json({ error: "Patient not found." }, { status: 404 });

  const parsed = prescriptionSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Please complete the prescription details." }, { status: 400 });
  if (parsed.data.endsAt && parsed.data.endsAt < parsed.data.refillOn) {
    return NextResponse.json({ error: "Series end must be on or after the first refill." }, { status: 400 });
  }

  const id = createPrescription(patientId, {
    medication: parsed.data.medication,
    dosage: parsed.data.dosage,
    quantity: parsed.data.quantity,
    refillOn: parsed.data.refillOn,
    refillSchedule: parsed.data.refillSchedule,
    endsAt: parsed.data.endsAt || null,
    instructions: parsed.data.instructions,
  });
  return NextResponse.json({ id }, { status: 201 });
}
