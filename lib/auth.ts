import "server-only";

import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getPatient } from "./db";

export const SESSION_COOKIE = "zealthy_session";
const THIRTY_DAYS = 60 * 60 * 24 * 30;

function secret() {
  return process.env.SESSION_SECRET ?? "local-development-secret-change-me";
}

function sign(value: string) {
  return createHmac("sha256", secret()).update(value).digest("base64url");
}

export function createSessionToken(patientId: number) {
  const payload = Buffer.from(
    JSON.stringify({ patientId, expiresAt: Date.now() + THIRTY_DAYS * 1000 }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token?: string) {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload);
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (
    signatureBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(signatureBuffer, expectedBuffer)
  ) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as {
      patientId: number;
      expiresAt: number;
    };
    return data.expiresAt > Date.now() ? data.patientId : null;
  } catch {
    return null;
  }
}

export async function currentPatient() {
  const store = await cookies();
  const id = verifySessionToken(store.get(SESSION_COOKIE)?.value);
  return id ? getPatient(id) : null;
}

export async function requirePatient() {
  const patient = await currentPatient();
  if (!patient) redirect("/");
  return patient;
}

export const sessionMaxAge = THIRTY_DAYS;
