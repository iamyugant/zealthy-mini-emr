import { NextResponse } from "next/server";
import { deletePrescription, updatePrescription } from "@/lib/db";
import { prescriptionSchema } from "@/lib/validation";

type Params = { params: Promise<{ id: string; prescriptionId: string }> };

export const runtime = "nodejs";

export async function PUT(request: Request, { params }: Params) {
  const values = await params;
  const parsed = prescriptionSchema.safeParse(await request.json());
  if (!parsed.success) return NextResponse.json({ error: "Please complete the prescription details." }, { status: 400 });
  if (parsed.data.endsAt && parsed.data.endsAt < parsed.data.refillOn) {
    return NextResponse.json({ error: "Series end must be on or after the first refill." }, { status: 400 });
  }

  const changes = updatePrescription(Number(values.id), Number(values.prescriptionId), {
    medication: parsed.data.medication,
    dosage: parsed.data.dosage,
    quantity: parsed.data.quantity,
    refillOn: parsed.data.refillOn,
    refillSchedule: parsed.data.refillSchedule,
    endsAt: parsed.data.endsAt || null,
    instructions: parsed.data.instructions,
  });
  return changes ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Prescription not found." }, { status: 404 });
}

export async function DELETE(_: Request, { params }: Params) {
  const values = await params;
  const changes = deletePrescription(Number(values.id), Number(values.prescriptionId));
  return changes ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Prescription not found." }, { status: 404 });
}
