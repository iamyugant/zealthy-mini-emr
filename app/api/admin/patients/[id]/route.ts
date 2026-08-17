import { NextResponse } from "next/server";
import { getPatient, updatePatient } from "@/lib/db";
import { patientSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id: value } = await params;
  const id = Number(value);
  if (!Number.isInteger(id) || !getPatient(id)) {
    return NextResponse.json({ error: "Patient not found." }, { status: 404 });
  }

  const parsed = patientSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Please review the patient information." }, { status: 400 });
  }

  try {
    const patient = updatePatient(id, {
      ...parsed.data,
      phone: parsed.data.phone ?? "",
      dateOfBirth: parsed.data.dateOfBirth ?? "",
      password: parsed.data.password || undefined,
    });
    return NextResponse.json({ patient });
  } catch {
    return NextResponse.json({ error: "That email is already in use." }, { status: 409 });
  }
}
