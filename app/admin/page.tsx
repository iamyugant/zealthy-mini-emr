import { CalendarDays, ChevronRight, Pill, Plus, Users } from "lucide-react";
import Link from "next/link";
import { AdminShell } from "@/components/AdminShell";
import { initials } from "@/lib/format";
import { listPatients } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function AdminPage() {
  const patients = listPatients();
  const appointments = patients.reduce((sum, patient) => sum + patient.appointmentCount, 0);
  const prescriptions = patients.reduce((sum, patient) => sum + patient.prescriptionCount, 0);
  return (
    <AdminShell>
      <div className="page-heading">
        <div><p className="eyebrow">Provider workspace</p><h1>Patient directory</h1><p className="lead">Manage patient details, appointment schedules, and prescriptions from one focused workspace.</p></div>
        <Link className="button button-primary" href="/admin/patients/new"><Plus size={17} /> Add patient</Link>
      </div>
      <div className="grid grid-3" style={{ marginBottom: 22 }}>
        <div className="card metric"><div className="metric-icon"><Users size={20} /></div><div className="metric-value">{patients.length}</div><div className="muted small">Active patients</div></div>
        <div className="card metric"><div className="metric-icon"><CalendarDays size={20} /></div><div className="metric-value">{appointments}</div><div className="muted small">Appointment series</div></div>
        <div className="card metric"><div className="metric-icon"><Pill size={20} /></div><div className="metric-value">{prescriptions}</div><div className="muted small">Active prescriptions</div></div>
      </div>
      <section className="card table-wrap">
        <table className="table">
          <thead><tr><th>Patient</th><th>Contact</th><th>Appointments</th><th>Prescriptions</th><th><span className="sr-only">Open</span></th></tr></thead>
          <tbody>{patients.map((patient) => <tr key={patient.id}>
            <td><div className="patient-cell"><div className="avatar">{initials(patient.name)}</div><div><strong>{patient.name}</strong><div className="muted small">Patient #{String(patient.id).padStart(4, "0")}</div></div></div></td>
            <td><div>{patient.email}</div><div className="muted small">{patient.phone || "No phone"}</div></td>
            <td><span className="pill"><CalendarDays size={13} />{patient.appointmentCount}</span></td>
            <td><span className="pill"><Pill size={13} />{patient.prescriptionCount}</span></td>
            <td><Link className="button button-outline button-icon" aria-label={`Open ${patient.name}`} href={`/admin/patients/${patient.id}`}><ChevronRight size={17} /></Link></td>
          </tr>)}</tbody>
        </table>
      </section>
    </AdminShell>
  );
}
