import { Cake, ChevronLeft, Mail, Pencil, Phone } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminShell } from "@/components/AdminShell";
import { AppointmentManager } from "@/components/AppointmentManager";
import { PatientForm } from "@/components/PatientForm";
import { PrescriptionManager } from "@/components/PrescriptionManager";
import { formatDate, initials } from "@/lib/format";
import { getDosageOptions, getMedicationOptions, getPatient, listAppointments, listPrescriptions } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function PatientRecordPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: value } = await params;
  const patient = getPatient(Number(value));
  if (!patient) notFound();
  const appointments = listAppointments(patient.id);
  const prescriptions = listPrescriptions(patient.id);
  return (
    <AdminShell>
      <Link className="button button-outline" href="/admin" style={{ marginBottom: 22 }}><ChevronLeft size={16} /> Patient directory</Link>
      <section className="card record-header">
        <div className="record-person"><div className="avatar">{initials(patient.name)}</div><div><p className="eyebrow">Patient #{String(patient.id).padStart(4, "0")}</p><h1 style={{ fontSize: 30 }}>{patient.name}</h1><div className="record-meta"><span><Mail size={14} />{patient.email}</span><span><Phone size={14} />{patient.phone || "Not provided"}</span><span><Cake size={14} />{patient.dateOfBirth ? formatDate(patient.dateOfBirth) : "Not provided"}</span></div></div></div>
        <details>
          <summary className="button button-outline" style={{ listStyle: "none" }}><Pencil size={16} /> Edit details</summary>
          <div className="card card-pad" style={{ marginTop: 14, minWidth: 320 }}><PatientForm patient={patient} /></div>
        </details>
      </section>
      <div className="grid grid-2">
        <AppointmentManager patientId={patient.id} appointments={appointments} />
        <PrescriptionManager patientId={patient.id} prescriptions={prescriptions} medications={getMedicationOptions()} dosages={getDosageOptions()} />
      </div>
    </AdminShell>
  );
}
