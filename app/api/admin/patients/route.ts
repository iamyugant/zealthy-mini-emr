import { NextResponse } from "next/server";
import { createPatient } from "@/lib/db";
import { patientSchema } from "@/lib/validation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const parsed = patientSchema.safeParse(await request.json());
  if (!parsed.success || !parsed.data.password) {
    return NextResponse.json({ error: "Complete all required fields. Password must have at least 8 characters." }, { status: 400 });
  }

  try {
    const patient = createPatient({
      ...parsed.data,
      phone: parsed.data.phone ?? "",
      dateOfBirth: parsed.data.dateOfBirth ?? "",
      password: parsed.data.password,
    });
    return NextResponse.json({ patient }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "A patient with this email already exists." }, { status: 409 });
  }
}
