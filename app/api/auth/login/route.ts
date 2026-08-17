import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import { createSessionToken, SESSION_COOKIE, sessionMaxAge } from "@/lib/auth";
import { findPatientByEmail } from "@/lib/db";

export const runtime = "nodejs";

const loginSchema = z.object({ email: z.email(), password: z.string().min(1) });

export async function POST(request: Request) {
  const result = loginSchema.safeParse(await request.json());
  if (!result.success) {
    return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  }

  const row = findPatientByEmail(result.data.email);
  const valid = row && await bcrypt.compare(result.data.password, String(row.password_hash));
  if (!row || !valid) {
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, createSessionToken(Number(row.id)), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: sessionMaxAge,
  });
  return response;
}
