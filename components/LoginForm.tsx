"use client";

import { ArrowRight, LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "Unable to sign in.");
      setLoading(false);
      return;
    }
    router.push("/portal");
    router.refresh();
  }

  return (
    <form className="login-form" onSubmit={submit}>
      <div className="field">
        <label htmlFor="email">Email address</label>
        <div style={{ position: "relative" }}>
          <Mail size={17} style={{ position: "absolute", left: 14, top: 14, color: "#647a75" }} />
          <input id="email" name="email" type="email" autoComplete="email" defaultValue="mark@some-email-provider.net" required style={{ paddingLeft: 42 }} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <div style={{ position: "relative" }}>
          <LockKeyhole size={17} style={{ position: "absolute", left: 14, top: 14, color: "#647a75" }} />
          <input id="password" name="password" type="password" autoComplete="current-password" defaultValue="Password123!" required style={{ paddingLeft: 42 }} />
        </div>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-primary" disabled={loading} type="submit" style={{ width: "100%", marginTop: 4 }}>
        {loading ? <LoaderCircle className="spin" size={18} /> : <>Sign in to my portal <ArrowRight size={18} /></>}
      </button>
    </form>
  );
}
