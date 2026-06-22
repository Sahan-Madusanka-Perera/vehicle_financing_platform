"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Calculator, GitCompare, Smartphone, LayoutDashboard } from "lucide-react";

const NAV_ITEMS = [
  { href: "/",           label: "Overview",    icon: LayoutDashboard },
  { href: "/dashboard",  label: "Dashboard",   icon: BarChart3 },
  { href: "/calculator", label: "Calculator",  icon: Calculator },
  { href: "/comparison", label: "Bank Rates",  icon: GitCompare },
  { href: "/mobile",     label: "Mobile App",  icon: Smartphone },
];

export default function Navbar() {
  const path = usePathname();

  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
      background: "rgba(255,255,255,0.8)",
      backdropFilter: "blur(24px)",
      borderBottom: "1px solid var(--bg-border)",
      padding: "0 24px",
    }}>
      <div style={{
        maxWidth: 1280, margin: "0 auto",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        height: 60,
      }}>
        {/* Logo */}
        <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 34, height: 34, borderRadius: 12,
            background: "var(--accent-primary)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 12px rgba(30,41,59,0.15)",
          }}>
            <BarChart3 size={18} color="white" />
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)", lineHeight: 1 }}>
              VehicleFinance<span style={{ color: "var(--accent-secondary)" }}>.lk</span>
            </div>
            <div style={{ fontSize: 10, color: "var(--text-muted)", marginTop: 2 }}>OR Case Study 4 · USJ Group 04</div>
          </div>
        </Link>

        {/* Nav Links */}
        <div style={{ display: "flex", gap: 4 }}>
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = path === href;
            return (
              <Link key={href} href={href} className={`nav-link${active ? " active" : ""}`}>
                <Icon size={15} />
                <span>{label}</span>
              </Link>
            );
          })}
        </div>

        {/* CTA */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span className="badge badge-purple">June 2026</span>
          <span className="badge badge-green">
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#047857", display: "inline-block" }} />
            Live Data
          </span>
        </div>
      </div>
    </nav>
  );
}
