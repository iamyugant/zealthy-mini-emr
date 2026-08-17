import { CalendarClock, Package, Pill, Repeat2 } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { requirePatient } from "@/lib/auth";
import { listPrescriptions } from "@/lib/db";
import { formatDate, titleCase } from "@/lib/format";
import { addMonths, prescriptionOccurrences } from "@/lib/recurrence";

export const dynamic = "force-dynamic";

export default async function PrescriptionsPage() {
  const patient = await requirePatient();
  const prescriptions = listPrescriptions(patient.id);
  const now = new Date();
  const until = addMonths(now, 3);
  return (
    <PortalShell>
      <div className="page-heading"><div><p className="eyebrow">Medication plan</p><h1>Your prescriptions</h1><p className="lead">Medication details and upcoming refill dates over the next three months.</p></div><span className="pill"><Pill size={14} />{prescriptions.length} prescriptions</span></div>
      <div className="grid grid-2">
        {prescriptions.map((item) => {
          const refills = prescriptionOccurrences(item, now, until);
          return <article className="card section-card" key={item.id}>
            <div className="section-head"><div className="record-person"><div className="item-icon"><Pill size={21} /></div><div><h2>{item.medication}</h2><span className="pill">{item.dosage}</span></div></div></div>
            <div className="list">
              <div className="summary-item" style={{ background: "#f7faf8", borderColor: "#dbe6e2" }}><span className="muted"><Package size={15} style={{ verticalAlign: -3, marginRight: 6 }} />Quantity</span><strong>{item.quantity}</strong></div>
              <div className="summary-item" style={{ background: "#f7faf8", borderColor: "#dbe6e2" }}><span className="muted"><Repeat2 size={15} style={{ verticalAlign: -3, marginRight: 6 }} />Schedule</span><strong>{titleCase(item.refillSchedule)}</strong></div>
            </div>
            {item.instructions && <p className="muted small" style={{ margin: "16px 0" }}><strong>Instructions:</strong> {item.instructions}</p>}
            <h3 style={{ marginTop: 18 }}><CalendarClock size={16} style={{ verticalAlign: -3, marginRight: 6 }} />Upcoming refills</h3>
            <div className="actions">{refills.map(({ occursAt }) => <span className="pill" key={occursAt.toISOString()}>{formatDate(occursAt)}</span>)}{!refills.length && <span className="muted small">No refills scheduled in the next three months.</span>}</div>
          </article>;
        })}
        {!prescriptions.length && <div className="empty">No prescriptions are currently on file.</div>}
      </div>
    </PortalShell>
  );
}
