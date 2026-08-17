import { Activity, Users } from "lucide-react";
import Link from "next/link";

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell">
      <header className="topbar">
        <div className="container topbar-inner">
          <Link className="brand" href="/admin"><span className="brand-mark"><Activity size={20} /></span>Zealthy <span className="pill">EMR</span></Link>
          <nav className="nav" aria-label="Admin navigation"><Link href="/admin"><Users size={15} style={{ verticalAlign: -2, marginRight: 5 }} />Patients</Link><Link href="/">Patient portal</Link></nav>
        </div>
      </header>
      <main className="main"><div className="container">{children}</div></main>
    </div>
  );
}
