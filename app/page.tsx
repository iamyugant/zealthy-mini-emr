import { Activity, HeartPulse, ShieldCheck, Sparkles } from "lucide-react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { currentPatient } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await currentPatient()) redirect("/portal");
  return (
    <main className="login-page">
      <section className="login-story">
        <div className="brand login-brand"><span className="brand-mark" style={{ background: "white", color: "#146b57" }}><Activity size={20} /></span>Zealthy Care</div>
        <div className="login-story-copy">
          <p className="eyebrow">Your care, in one place</p>
          <h1>Feel informed.<br />Stay on track.</h1>
          <p>Appointments, medications, and your essential health details are organized in one simple, secure portal.</p>
          <div className="trust-row"><span className="trust-pill"><ShieldCheck size={15} />Private access</span><span className="trust-pill"><HeartPulse size={15} />Care at a glance</span><span className="trust-pill"><Sparkles size={15} />Simple by design</span></div>
        </div>
        <p className="small" style={{ color: "#a8c8be", margin: 0 }}>Need help? Contact your care team.</p>
      </section>
      <section className="login-panel">
        <div className="login-box">
          <p className="eyebrow">Patient portal</p><h2>Welcome back</h2><p className="lead">Sign in to review your care plan.</p>
          <LoginForm />
          <div className="demo-note"><strong>Demo access</strong><br />mark@some-email-provider.net<br />Password123!</div>
          <p className="small muted" style={{ textAlign: "center", marginTop: 20 }}><a href="/admin" style={{ color: "#146b57", fontWeight: 750 }}>Open the provider EMR →</a></p>
        </div>
      </section>
    </main>
  );
}
