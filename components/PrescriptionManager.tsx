"use client";

import { LoaderCircle, Pencil, Pill, Plus, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { formatDate, titleCase } from "@/lib/format";
import type { Prescription } from "@/lib/types";

export function PrescriptionManager({ patientId, prescriptions, medications, dosages }: { patientId: number; prescriptions: Prescription[]; medications: string[]; dosages: string[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Prescription | null | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
    const url = editing
      ? `/api/admin/patients/${patientId}/prescriptions/${editing.id}`
      : `/api/admin/patients/${patientId}/prescriptions`;
    const response = await fetch(url, {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "Unable to save prescription.");
      setSaving(false);
      return;
    }
    setEditing(undefined);
    setSaving(false);
    router.refresh();
  }

  async function remove(id: number) {
    if (!window.confirm("Delete this prescription?")) return;
    await fetch(`/api/admin/patients/${patientId}/prescriptions/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <section className="card section-card">
      <div className="section-head">
        <div><h2>Prescriptions</h2><p className="muted small">Manage medication and refill schedules.</p></div>
        <button className="button button-secondary" onClick={() => setEditing(null)}><Plus size={16} /> New prescription</button>
      </div>
      <div className="list">
        {prescriptions.map((item) => (
          <article className="item-card" key={item.id}>
            <div className="item-icon"><Pill size={21} /></div>
            <div>
              <h3>{item.medication} <span className="muted" style={{ fontWeight: 500 }}>· {item.dosage}</span></h3>
              <div className="item-meta"><span>Qty {item.quantity}</span><span>•</span><span>Refill {formatDate(item.refillOn)}</span><span>•</span><span>{titleCase(item.refillSchedule)}</span>{item.endsAt && <><span>•</span><span>Ends {formatDate(item.endsAt)}</span></>}</div>
              {item.instructions && <p className="muted small" style={{ margin: "7px 0 0" }}>{item.instructions}</p>}
            </div>
            <div className="actions"><button className="button button-outline button-icon" aria-label={`Edit ${item.medication}`} onClick={() => setEditing(item)}><Pencil size={16} /></button><button className="button button-danger button-icon" aria-label={`Delete ${item.medication}`} onClick={() => remove(item.id)}><Trash2 size={16} /></button></div>
          </article>
        ))}
        {!prescriptions.length && <div className="empty">No prescriptions have been added.</div>}
      </div>
      {editing !== undefined && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setEditing(undefined)}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="prescription-title">
            <div className="modal-head"><div><h2 id="prescription-title">{editing ? "Edit prescription" : "Add prescription"}</h2><p className="muted small">Use an end date to stop recurring refills.</p></div><button className="button button-outline button-icon" onClick={() => setEditing(undefined)} aria-label="Close"><X size={18} /></button></div>
            <form onSubmit={submit}>
              <div className="form-grid">
                <div className="field"><label htmlFor="medication">Medication *</label><select id="medication" name="medication" defaultValue={editing?.medication ?? medications[0]}>{medications.map((item) => <option key={item}>{item}</option>)}</select></div>
                <div className="field"><label htmlFor="dosage">Dosage *</label><select id="dosage" name="dosage" defaultValue={editing?.dosage ?? dosages[0]}>{dosages.map((item) => <option key={item}>{item}</option>)}</select></div>
                <div className="field"><label htmlFor="quantity">Quantity *</label><input id="quantity" name="quantity" type="number" min="1" defaultValue={editing?.quantity ?? 1} required /></div>
                <div className="field"><label htmlFor="refillOn">First refill *</label><input id="refillOn" name="refillOn" type="date" defaultValue={editing?.refillOn} required /></div>
                <div className="field"><label htmlFor="refillSchedule">Refill schedule</label><select id="refillSchedule" name="refillSchedule" defaultValue={editing?.refillSchedule ?? "monthly"}><option value="none">One-time</option><option value="monthly">Monthly</option><option value="quarterly">Every 3 months</option></select></div>
                <div className="field"><label htmlFor="prescriptionEndsAt">Refills end</label><input id="prescriptionEndsAt" name="endsAt" type="date" defaultValue={editing?.endsAt ?? ""} /></div>
                <div className="field field-full"><label htmlFor="instructions">Instructions</label><textarea id="instructions" name="instructions" defaultValue={editing?.instructions} /></div>
              </div>
              {error && <p className="form-error" role="alert">{error}</p>}
              <div className="form-actions"><button className="button button-outline" type="button" onClick={() => setEditing(undefined)}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? <LoaderCircle size={16} /> : <Pill size={16} />} Save prescription</button></div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
