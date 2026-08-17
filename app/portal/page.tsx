import { ArrowRight, CalendarCheck, HeartPulse, Pill, UserRound } from "lucide-react";
import Link from "next/link";
import { PortalShell } from "@/components/PortalShell";
import { requirePatient } from "@/lib/auth";
import { listAppointments, listPrescriptions } from "@/lib/db";
import { formatDate, formatDateTime } from "@/lib/format";
import { appointmentOccurrences, endOfDayAfter, prescriptionOccurrences } from "@/lib/recurrence";

export const dynamic = "force-dynamic";

export default async function PortalPage() {
  const patient = await requirePatient();
  const now = new Date();
  const sevenDays = endOfDayAfter(now, 7);
  const appointments = listAppointments(patient.id)
    .flatMap((item) => appointmentOccurrences(item, now, sevenDays))
    .sort((a, b) => a.occursAt.getTime() - b.occursAt.getTime());
  const refills = listPrescriptions(patient.id)
    .flatMap((item) => prescriptionOccurrences(item, now, sevenDays))
    .sort((a, b) => a.occursAt.getTime() - b.occursAt.getTime());

  return (
    <PortalShell>
      <section className="card hero-panel" style={{ marginBottom: 22 }}>
        <p className="eyebrow">Your care overview</p><h1>Good to see you, {patient.name.split(" ")[0]}.</h1><p className="lead">Here is what is coming up over the next seven days.</p>
        <div className="summary-list">
          <div className="summary-item"><span><CalendarCheck size={18} style={{ verticalAlign: -4, marginRight: 9 }} />Upcoming appointments</span><strong>{appointments.length}</strong></div>
          <div className="summary-item"><span><Pill size={18} style={{ verticalAlign: -4, marginRight: 9 }} />Medication refills</span><strong>{refills.length}</strong></div>
        </div>
      </section>
      <div className="grid grid-3" style={{ marginBottom: 22 }}>
        <div className="card metric"><div className="metric-icon"><CalendarCheck size={20} /></div><div className="metric-value">{appointments.length}</div><div className="muted small">Visits in the next 7 days</div></div>
        <div className="card metric"><div className="metric-icon"><Pill size={20} /></div><div className="metric-value">{refills.length}</div><div className="muted small">Refills in the next 7 days</div></div>
        <div className="card metric"><div className="metric-icon"><HeartPulse size={20} /></div><div className="metric-value">On track</div><div className="muted small">Your care plan is up to date</div></div>
      </div>
      <div className="grid grid-2">
        <section className="card section-card">
          <div className="section-head"><div><h2>Coming up</h2><p className="muted small">Appointments and refills within 7 days</p></div></div>
          <div className="list">
            {appointments.map(({ item, occursAt }) => <div className="item-card" key={`a-${item.id}-${occursAt.toISOString()}`}><div className="item-icon"><CalendarCheck size={20} /></div><div><h3>{item.provider}</h3><p className="muted small" style={{ margin: 0 }}>{formatDateTime(occursAt)} · Appointment</p></div></div>)}
            {refills.map(({ item, occursAt }) => <div className="item-card" key={`r-${item.id}-${occursAt.toISOString()}`}><div className="item-icon"><Pill size={20} /></div><div><h3>{item.medication} {item.dosage}</h3><p className="muted small" style={{ margin: 0 }}>{formatDate(occursAt)} · Refill</p></div></div>)}
            {!appointments.length && !refills.length && <div className="empty">Nothing needs your attention in the next seven days.</div>}
          </div>
        </section>
        <section className="card section-card">
          <div className="section-head"><div><h2>Your information</h2><p className="muted small">Basic information on file</p></div><div className="item-icon"><UserRound size={20} /></div></div>
          <div className="list">
            <div className="summary-item" style={{ background: "#f7faf8", borderColor: "#dbe6e2" }}><span className="muted">Name</span><strong>{patient.name}</strong></div>
            <div className="summary-item" style={{ background: "#f7faf8", borderColor: "#dbe6e2" }}><span className="muted">Email</span><strong>{patient.email}</strong></div>
            <div className="summary-item" style={{ background: "#f7faf8", borderColor: "#dbe6e2" }}><span className="muted">Phone</span><strong>{patient.phone || "Not provided"}</strong></div>
            <div className="summary-item" style={{ background: "#f7faf8", borderColor: "#dbe6e2" }}><span className="muted">Date of birth</span><strong>{patient.dateOfBirth ? formatDate(patient.dateOfBirth) : "Not provided"}</strong></div>
          </div>
          <div className="actions" style={{ marginTop: 18 }}><Link className="button button-secondary" href="/portal/appointments">All appointments <ArrowRight size={16} /></Link><Link className="button button-secondary" href="/portal/prescriptions">All prescriptions <ArrowRight size={16} /></Link></div>
        </section>
      </div>
    </PortalShell>
  );
}
