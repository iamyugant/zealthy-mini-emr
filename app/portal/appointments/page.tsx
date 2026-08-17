import { CalendarDays, Clock3, Repeat2 } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { requirePatient } from "@/lib/auth";
import { listAppointments } from "@/lib/db";
import { formatDateTime, titleCase } from "@/lib/format";
import { addMonths, appointmentOccurrences } from "@/lib/recurrence";

export const dynamic = "force-dynamic";

export default async function AppointmentsPage() {
  const patient = await requirePatient();
  const now = new Date();
  const until = addMonths(now, 3);
  const occurrences = listAppointments(patient.id)
    .flatMap((item) => appointmentOccurrences(item, now, until))
    .sort((a, b) => a.occursAt.getTime() - b.occursAt.getTime());
  return (
    <PortalShell>
      <div className="page-heading"><div><p className="eyebrow">Three-month schedule</p><h1>Your appointments</h1><p className="lead">Every scheduled visit over the next three months, including recurring appointments.</p></div><span className="pill"><CalendarDays size={14} />{occurrences.length} upcoming</span></div>
      <section className="card section-card">
        <div className="timeline">
          {occurrences.map(({ item, occursAt }) => (
            <article className="timeline-row" key={`${item.id}-${occursAt.toISOString()}`}>
              <div className="timeline-date">{new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" }).format(occursAt)}</div>
              <div className="timeline-dot" />
              <div className="timeline-content"><h3>{item.provider}</h3><div className="item-meta"><span><Clock3 size={13} />{formatDateTime(occursAt)}</span><span><Repeat2 size={13} />{titleCase(item.repeatSchedule)}</span></div>{item.notes && <p className="muted small" style={{ margin: "8px 0 0" }}>{item.notes}</p>}</div>
            </article>
          ))}
          {!occurrences.length && <div className="empty">No appointments are scheduled in the next three months.</div>}
        </div>
      </section>
    </PortalShell>
  );
}
