import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { PatientForm } from "@/components/PatientForm";

export default function NewPatientPage() {
  return (
    <AdminShell>
      <Link className="button button-outline" href="/admin" style={{ marginBottom: 22 }}><ChevronLeft size={16} /> Patient directory</Link>
      <div className="page-heading"><div><p className="eyebrow">New record</p><h1>Add a patient</h1><p className="lead">Create a portal-ready patient profile and set their first password.</p></div></div>
      <section className="card card-pad form-card"><PatientForm /></section>
    </AdminShell>
  );
}
