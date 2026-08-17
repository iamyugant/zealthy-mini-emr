"use client";

import { CalendarClock, LoaderCircle, Pencil, Plus, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { formatDateTime, titleCase } from "@/lib/format";
import type { Appointment } from "@/lib/types";

function localDateTime(value?: string) {
  if (!value) return "";
  const date = new Date(value);
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export function AppointmentManager({ patientId, appointments }: { patientId: number; appointments: Appointment[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Appointment | null | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const payload = Object.fromEntries(new FormData(event.currentTarget).entries());
    const url = editing
      ? `/api/admin/patients/${patientId}/appointments/${editing.id}`
      : `/api/admin/patients/${patientId}/appointments`;
    const response = await fetch(url, {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "Unable to save appointment.");
      setSaving(false);
      return;
    }
    setEditing(undefined);
    setSaving(false);
    router.refresh();
  }

  async function remove(id: number) {
    if (!window.confirm("Delete this appointment series?")) return;
    await fetch(`/api/admin/patients/${patientId}/appointments/${id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <section className="card section-card">
      <div className="section-head">
        <div><h2>Appointments</h2><p className="muted small">Schedule one-time or recurring visits.</p></div>
        <button className="button button-secondary" onClick={() => setEditing(null)}><Plus size={16} /> New appointment</button>
      </div>
      <div className="list">
        {appointments.map((item) => (
          <article className="item-card" key={item.id}>
            <div className="item-icon"><CalendarClock size={21} /></div>
            <div>
              <h3>{item.provider}</h3>
              <div className="item-meta">
                <span>{formatDateTime(item.startsAt)}</span><span>•</span>
                <span>{titleCase(item.repeatSchedule)}</span>
                {item.endsAt && <><span>•</span><span>Ends {formatDateTime(item.endsAt)}</span></>}
              </div>
              {item.notes && <p className="muted small" style={{ margin: "7px 0 0" }}>{item.notes}</p>}
            </div>
            <div className="actions">
              <button className="button button-outline button-icon" aria-label={`Edit appointment with ${item.provider}`} onClick={() => setEditing(item)}><Pencil size={16} /></button>
              <button className="button button-danger button-icon" aria-label={`Delete appointment with ${item.provider}`} onClick={() => remove(item.id)}><Trash2 size={16} /></button>
            </div>
          </article>
        ))}
        {!appointments.length && <div className="empty">No appointments have been scheduled.</div>}
      </div>
      {editing !== undefined && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setEditing(undefined)}>
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="appointment-title">
            <div className="modal-head"><div><h2 id="appointment-title">{editing ? "Edit appointment" : "Schedule appointment"}</h2><p className="muted small">Recurring visits can be stopped with a series end date.</p></div><button className="button button-outline button-icon" onClick={() => setEditing(undefined)} aria-label="Close"><X size={18} /></button></div>
            <form onSubmit={submit}>
              <div className="form-grid">
                <div className="field field-full"><label htmlFor="provider">Provider name *</label><input id="provider" name="provider" defaultValue={editing?.provider} required /></div>
                <div className="field"><label htmlFor="startsAt">First appointment *</label><input id="startsAt" name="startsAt" type="datetime-local" defaultValue={localDateTime(editing?.startsAt)} required /></div>
                <div className="field"><label htmlFor="repeatSchedule">Repeat</label><select id="repeatSchedule" name="repeatSchedule" defaultValue={editing?.repeatSchedule ?? "none"}><option value="none">Does not repeat</option><option value="weekly">Weekly</option><option value="biweekly">Every 2 weeks</option><option value="monthly">Monthly</option></select></div>
                <div className="field"><label htmlFor="appointmentEndsAt">Series ends</label><input id="appointmentEndsAt" name="endsAt" type="datetime-local" defaultValue={localDateTime(editing?.endsAt ?? undefined)} /></div>
                <div className="field field-full"><label htmlFor="appointmentNotes">Notes</label><textarea id="appointmentNotes" name="notes" defaultValue={editing?.notes} /></div>
              </div>
              {error && <p className="form-error" role="alert">{error}</p>}
              <div className="form-actions"><button className="button button-outline" type="button" onClick={() => setEditing(undefined)}>Cancel</button><button className="button button-primary" disabled={saving}>{saving ? <LoaderCircle size={16} /> : <CalendarClock size={16} />} Save appointment</button></div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
