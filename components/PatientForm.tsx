"use client";

import { LoaderCircle, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import type { Patient } from "@/lib/types";

export function PatientForm({ patient }: { patient?: Patient }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    const response = await fetch(patient ? `/api/admin/patients/${patient.id}` : "/api/admin/patients", {
      method: patient ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "Unable to save patient.");
      setSaving(false);
      return;
    }
    router.push(`/admin/patients/${data.patient.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={submit}>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="name">Full name *</label>
          <input id="name" name="name" defaultValue={patient?.name} required />
        </div>
        <div className="field">
          <label htmlFor="email">Email address *</label>
          <input id="email" name="email" type="email" defaultValue={patient?.email} required />
        </div>
        <div className="field">
          <label htmlFor="phone">Phone</label>
          <input id="phone" name="phone" type="tel" defaultValue={patient?.phone} />
        </div>
        <div className="field">
          <label htmlFor="dateOfBirth">Date of birth</label>
          <input id="dateOfBirth" name="dateOfBirth" type="date" defaultValue={patient?.dateOfBirth} />
        </div>
        <div className="field field-full">
          <label htmlFor="password">{patient ? "New password" : "Temporary password *"}</label>
          <input id="password" name="password" type="password" minLength={8} required={!patient} placeholder={patient ? "Leave blank to keep the current password" : "At least 8 characters"} />
          <span className="muted small">Patients can use this password to access their portal.</span>
        </div>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions">
        <button className="button button-outline" type="button" onClick={() => router.back()}>Cancel</button>
        <button className="button button-primary" type="submit" disabled={saving}>
          {saving ? <LoaderCircle size={17} /> : <Save size={17} />} {patient ? "Save patient" : "Create patient"}
        </button>
      </div>
    </form>
  );
}
