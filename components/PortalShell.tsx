import { Activity, CalendarDays, LayoutDashboard, Pill } from "lucide-react";
import Link from "next/link";
import { LogoutButton } from "./LogoutButton";

export function PortalShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell">
      <header className="topbar">
        <div className="container topbar-inner">
          <Link className="brand" href="/portal"><span className="brand-mark"><Activity size={20} /></span>Zealthy Care</Link>
          <nav className="nav" aria-label="Patient navigation">
            <Link href="/portal"><LayoutDashboard size={15} style={{ verticalAlign: -2, marginRight: 5 }} />Overview</Link>
            <Link href="/portal/appointments"><CalendarDays size={15} style={{ verticalAlign: -2, marginRight: 5 }} />Appointments</Link>
            <Link href="/portal/prescriptions"><Pill size={15} style={{ verticalAlign: -2, marginRight: 5 }} />Prescriptions</Link>
          </nav>
          <LogoutButton />
        </div>
      </header>
      <main className="main"><div className="container">{children}</div></main>
    </div>
  );
}
