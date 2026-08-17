import { NextResponse } from "next/server";
import { createAppointment, getPatient } from "@/lib/db";
import { appointmentSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: value } = await params;
  const patientId = Number(value);
  if (!getPatient(patientId)) return NextResponse.json({ error: "Patient not found." }, { status: 404 });

  const parsed = appointmentSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Please complete the appointment details." }, { status: 400 });

  const startsAt = new Date(parsed.data.startsAt).toISOString();
  const endsAt = parsed.data.endsAt ? new Date(parsed.data.endsAt).toISOString() : null;
  if (endsAt && new Date(endsAt) < new Date(startsAt)) {
    return NextResponse.json({ error: "Series end must be after the first appointment." }, { status: 400 });
  }

  const id = createAppointment(patientId, {
    provider: parsed.data.provider,
    startsAt,
    repeatSchedule: parsed.data.repeatSchedule,
    endsAt,
    notes: parsed.data.notes,
  });
  return NextResponse.json({ id }, { status: 201 });
}
