import { NextResponse } from "next/server";
import { deleteAppointment, updateAppointment } from "@/lib/db";
import { appointmentSchema } from "@/lib/validation";

type Params = { params: Promise<{ id: string; appointmentId: string }> };

export const runtime = "nodejs";

export async function PUT(request: Request, { params }: Params) {
  const values = await params;
  const patientId = Number(values.id);
  const appointmentId = Number(values.appointmentId);
  const parsed = appointmentSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Please complete the appointment details." }, { status: 400 });

  const startsAt = new Date(parsed.data.startsAt).toISOString();
  const endsAt = parsed.data.endsAt ? new Date(parsed.data.endsAt).toISOString() : null;
  if (endsAt && new Date(endsAt) < new Date(startsAt)) {
    return NextResponse.json({ error: "Series end must be after the first appointment." }, { status: 400 });
  }

  const changes = updateAppointment(patientId, appointmentId, {
    provider: parsed.data.provider,
    startsAt,
    repeatSchedule: parsed.data.repeatSchedule,
    endsAt,
    notes: parsed.data.notes,
  });
  return changes ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Appointment not found." }, { status: 404 });
}

export async function DELETE(_: Request, { params }: Params) {
  const values = await params;
  const changes = deleteAppointment(Number(values.id), Number(values.appointmentId));
  return changes ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Appointment not found." }, { status: 404 });
}
