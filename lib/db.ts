import "server-only";

import bcrypt from "bcryptjs";
import Database from "better-sqlite3";
import { mkdirSync } from "fs";
import { dirname, resolve } from "path";
import type {
  Appointment,
  Patient,
  PatientWithCounts,
  Prescription,
} from "./types";

type Sqlite = InstanceType<typeof Database>;

declare global {
  var zealthyDb: Sqlite | undefined;
}

function databasePath() {
  return resolve(process.cwd(), process.env.DATABASE_PATH ?? "data/zealthy.db");
}

function migrate(db: Sqlite) {
  db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS patients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      phone TEXT NOT NULL DEFAULT '',
      date_of_birth TEXT NOT NULL DEFAULT '',
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
      provider TEXT NOT NULL,
      starts_at TEXT NOT NULL,
      repeat_schedule TEXT NOT NULL CHECK(repeat_schedule IN ('none','weekly','biweekly','monthly')),
      ends_at TEXT,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS prescriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
      medication TEXT NOT NULL,
      dosage TEXT NOT NULL,
      quantity INTEGER NOT NULL CHECK(quantity > 0),
      refill_on TEXT NOT NULL,
      refill_schedule TEXT NOT NULL CHECK(refill_schedule IN ('none','monthly','quarterly')),
      ends_at TEXT,
      instructions TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS medication_options (
      name TEXT PRIMARY KEY
    );

    CREATE TABLE IF NOT EXISTS dosage_options (
      value TEXT PRIMARY KEY
    );

    CREATE INDEX IF NOT EXISTS idx_appointments_patient ON appointments(patient_id);
    CREATE INDEX IF NOT EXISTS idx_prescriptions_patient ON prescriptions(patient_id);
  `);
}

function seed(db: Sqlite) {
  const count = db.prepare("SELECT COUNT(*) AS count FROM patients").get() as {
    count: number;
  };
  if (count.count > 0) return;

  const insertPatient = db.prepare(
    `INSERT INTO patients (name, email, phone, date_of_birth, password_hash)
     VALUES (?, ?, ?, ?, ?)`,
  );
  const insertAppointment = db.prepare(
    `INSERT INTO appointments
      (patient_id, provider, starts_at, repeat_schedule, ends_at, notes)
     VALUES (?, ?, ?, ?, ?, ?)`,
  );
  const insertPrescription = db.prepare(
    `INSERT INTO prescriptions
      (patient_id, medication, dosage, quantity, refill_on, refill_schedule, ends_at, instructions)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  );

  const passwordHash = bcrypt.hashSync("Password123!", 10);
  const transaction = db.transaction(() => {
    const mark = insertPatient.run(
      "Mark Johnson",
      "mark@some-email-provider.net",
      "+1 (555) 014-2001",
      "1988-06-14",
      passwordHash,
    );
    const lisa = insertPatient.run(
      "Lisa Smith",
      "lisa@some-email-provider.net",
      "+1 (555) 014-2002",
      "1992-11-03",
      passwordHash,
    );

    insertAppointment.run(mark.lastInsertRowid, "Dr Kim West", "2026-04-16T16:30:00.000-07:00", "weekly", null, "Routine follow-up");
    insertAppointment.run(mark.lastInsertRowid, "Dr Lin James", "2026-04-19T18:30:00.000-07:00", "monthly", null, "Medication review");
    insertAppointment.run(lisa.lastInsertRowid, "Dr Sally Field", "2026-04-22T18:15:00.000-07:00", "monthly", null, "Care plan check-in");
    insertAppointment.run(lisa.lastInsertRowid, "Dr Lin James", "2026-04-25T20:00:00.000-07:00", "weekly", null, "Progress consultation");

    insertPrescription.run(mark.lastInsertRowid, "Lexapro", "5mg", 2, "2026-04-05", "monthly", null, "Take once daily");
    insertPrescription.run(mark.lastInsertRowid, "Ozempic", "1mg", 1, "2026-04-10", "monthly", null, "Use as directed by provider");
    insertPrescription.run(lisa.lastInsertRowid, "Metformin", "500mg", 2, "2026-04-15", "monthly", null, "Take with meals");
    insertPrescription.run(lisa.lastInsertRowid, "Diovan", "100mg", 1, "2026-04-25", "monthly", null, "Take once daily");

    const insertMedication = db.prepare("INSERT INTO medication_options (name) VALUES (?)");
    for (const medication of ["Diovan", "Lexapro", "Metformin", "Ozempic", "Prozac", "Seroquel", "Tegretol"]) {
      insertMedication.run(medication);
    }

    const insertDosage = db.prepare("INSERT INTO dosage_options (value) VALUES (?)");
    for (const dosage of ["1mg", "2mg", "3mg", "5mg", "10mg", "25mg", "50mg", "100mg", "250mg", "500mg", "1000mg"]) {
      insertDosage.run(dosage);
    }
  });
  transaction();
}

export function getDb() {
  if (!global.zealthyDb) {
    const path = databasePath();
    mkdirSync(dirname(path), { recursive: true });
    const db = new Database(path);
    db.pragma("journal_mode = WAL");
    migrate(db);
    seed(db);
    global.zealthyDb = db;
  }
  return global.zealthyDb;
}

function patientFromRow(row: Record<string, unknown>): Patient {
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: String(row.phone),
    dateOfBirth: String(row.date_of_birth),
    createdAt: String(row.created_at),
  };
}

function appointmentFromRow(row: Record<string, unknown>): Appointment {
  return {
    id: Number(row.id),
    patientId: Number(row.patient_id),
    provider: String(row.provider),
    startsAt: String(row.starts_at),
    repeatSchedule: String(row.repeat_schedule) as Appointment["repeatSchedule"],
    endsAt: row.ends_at ? String(row.ends_at) : null,
    notes: String(row.notes),
  };
}

function prescriptionFromRow(row: Record<string, unknown>): Prescription {
  return {
    id: Number(row.id),
    patientId: Number(row.patient_id),
    medication: String(row.medication),
    dosage: String(row.dosage),
    quantity: Number(row.quantity),
    refillOn: String(row.refill_on),
    refillSchedule: String(row.refill_schedule) as Prescription["refillSchedule"],
    endsAt: row.ends_at ? String(row.ends_at) : null,
    instructions: String(row.instructions),
  };
}

export function listPatients(): PatientWithCounts[] {
  const rows = getDb().prepare(`
    SELECT p.*,
      COUNT(DISTINCT a.id) AS appointment_count,
      COUNT(DISTINCT rx.id) AS prescription_count
    FROM patients p
    LEFT JOIN appointments a ON a.patient_id = p.id
    LEFT JOIN prescriptions rx ON rx.patient_id = p.id
    GROUP BY p.id
    ORDER BY p.name
  `).all() as Record<string, unknown>[];
  return rows.map((row) => ({
    ...patientFromRow(row),
    appointmentCount: Number(row.appointment_count),
    prescriptionCount: Number(row.prescription_count),
  }));
}

export function getPatient(id: number) {
  const row = getDb().prepare("SELECT * FROM patients WHERE id = ?").get(id) as
    | Record<string, unknown>
    | undefined;
  return row ? patientFromRow(row) : null;
}

export function findPatientByEmail(email: string) {
  return getDb().prepare("SELECT * FROM patients WHERE email = ? COLLATE NOCASE").get(email) as
    | Record<string, unknown>
    | undefined;
}

export function createPatient(input: {
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  password: string;
}) {
  const result = getDb()
    .prepare(`INSERT INTO patients (name, email, phone, date_of_birth, password_hash)
      VALUES (?, ?, ?, ?, ?)`)
    .run(input.name, input.email, input.phone, input.dateOfBirth, bcrypt.hashSync(input.password, 10));
  return getPatient(Number(result.lastInsertRowid));
}

export function updatePatient(id: number, input: {
  name: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  password?: string;
}) {
  const db = getDb();
  if (input.password) {
    db.prepare(`UPDATE patients SET name=?, email=?, phone=?, date_of_birth=?, password_hash=? WHERE id=?`)
      .run(input.name, input.email, input.phone, input.dateOfBirth, bcrypt.hashSync(input.password, 10), id);
  } else {
    db.prepare(`UPDATE patients SET name=?, email=?, phone=?, date_of_birth=? WHERE id=?`)
      .run(input.name, input.email, input.phone, input.dateOfBirth, id);
  }
  return getPatient(id);
}

export function listAppointments(patientId: number) {
  return (getDb().prepare("SELECT * FROM appointments WHERE patient_id = ? ORDER BY starts_at").all(patientId) as Record<string, unknown>[])
    .map(appointmentFromRow);
}

export function createAppointment(patientId: number, input: Omit<Appointment, "id" | "patientId">) {
  const result = getDb().prepare(`INSERT INTO appointments
    (patient_id, provider, starts_at, repeat_schedule, ends_at, notes) VALUES (?, ?, ?, ?, ?, ?)`)
    .run(patientId, input.provider, input.startsAt, input.repeatSchedule, input.endsAt, input.notes);
  return Number(result.lastInsertRowid);
}

export function updateAppointment(patientId: number, id: number, input: Omit<Appointment, "id" | "patientId">) {
  return getDb().prepare(`UPDATE appointments SET provider=?, starts_at=?, repeat_schedule=?, ends_at=?, notes=?
    WHERE id=? AND patient_id=?`)
    .run(input.provider, input.startsAt, input.repeatSchedule, input.endsAt, input.notes, id, patientId).changes;
}

export function deleteAppointment(patientId: number, id: number) {
  return getDb().prepare("DELETE FROM appointments WHERE id=? AND patient_id=?").run(id, patientId).changes;
}

export function listPrescriptions(patientId: number) {
  return (getDb().prepare("SELECT * FROM prescriptions WHERE patient_id = ? ORDER BY medication").all(patientId) as Record<string, unknown>[])
    .map(prescriptionFromRow);
}

export function createPrescription(patientId: number, input: Omit<Prescription, "id" | "patientId">) {
  const result = getDb().prepare(`INSERT INTO prescriptions
    (patient_id, medication, dosage, quantity, refill_on, refill_schedule, ends_at, instructions)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(patientId, input.medication, input.dosage, input.quantity, input.refillOn, input.refillSchedule, input.endsAt, input.instructions);
  return Number(result.lastInsertRowid);
}

export function updatePrescription(patientId: number, id: number, input: Omit<Prescription, "id" | "patientId">) {
  return getDb().prepare(`UPDATE prescriptions SET medication=?, dosage=?, quantity=?, refill_on=?, refill_schedule=?, ends_at=?, instructions=?
    WHERE id=? AND patient_id=?`)
    .run(input.medication, input.dosage, input.quantity, input.refillOn, input.refillSchedule, input.endsAt, input.instructions, id, patientId).changes;
}

export function deletePrescription(patientId: number, id: number) {
  return getDb().prepare("DELETE FROM prescriptions WHERE id=? AND patient_id=?").run(id, patientId).changes;
}

export function getMedicationOptions() {
  return (getDb().prepare("SELECT name FROM medication_options ORDER BY name").all() as { name: string }[]).map((row) => row.name);
}

export function getDosageOptions() {
  return (getDb().prepare("SELECT value FROM dosage_options ORDER BY CAST(value AS INTEGER)").all() as { value: string }[]).map((row) => row.value);
}
