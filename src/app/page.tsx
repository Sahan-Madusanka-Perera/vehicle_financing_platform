"use client";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import {
  BarChart3, Calculator, GitCompare, Smartphone,
  ChevronRight, BookOpen, Users, TrendingUp, Shield
} from "lucide-react";

const FEATURES = [
  {
    icon: BarChart3,
    title: "Analysis Dashboard",
    desc: "Interactive charts showing EMI breakdown, cost heatmaps, and sensitivity analysis across all five vehicle price categories.",
    href: "/dashboard",
    bg: "var(--pastel-mint)",
    textColor: "#047857",
  },
  {
    icon: Calculator,
    title: "EMI Calculator",
    desc: "Real-time EMI and total ownership cost computation with amortisation schedule — fuel, insurance, maintenance and more.",
    href: "/calculator",
    bg: "var(--pastel-pink)",
    textColor: "#be123c",
  },
  {
    icon: GitCompare,
    title: "Bank Rate Comparison",
    desc: "Side-by-side comparison of vehicle loan and leasing rates from 8 major Sri Lankan banks. Sort by effective rate, NPV, and total cost.",
    href: "/comparison",
    bg: "var(--pastel-blue)",
    textColor: "#0369a1",
  },
  {
    icon: Smartphone,
    title: "Mobile App Prototype",
    desc: "Interactive prototype of the Vehicle Affordability Planner — the DSS mobile concept introduced in our research proposal.",
    href: "/mobile",
    bg: "var(--pastel-yellow)",
    textColor: "#b45309",
  },
];

const STATS = [
  { value: "5",   label: "Price Categories",   icon: TrendingUp },
  { value: "8",   label: "Banks Surveyed",     icon: Shield },
  { value: "60%", label: "LTV Ratio (CBSL)",   icon: BookOpen },
  { value: "60",  label: "Month Tenure",       icon: Users },
];

export default function HomePage() {
  return (
    <>
      <Navbar />

      <main style={{ paddingTop: 60 }}>
        {/* ── Hero ── */}
        <section style={{
          minHeight: "90vh",
          display: "flex", alignItems: "center",
          padding: "80px 24px",
          position: "relative",
          overflow: "hidden",
        }}>
          {/* Subtle light grid overlay */}
          <div style={{
            position: "absolute", inset: 0,
            backgroundImage:
              "linear-gradient(rgba(0,0,0,0.02) 1px, transparent 1px), " +
              "linear-gradient(90deg, rgba(0,0,0,0.02) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
            pointerEvents: "none",
          }} />

          <div style={{ maxWidth: 1280, margin: "0 auto", width: "100%", position: "relative" }}>
            <div style={{ maxWidth: 760 }}>
              {/* Badge row */}
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 28 }}>
                <span className="badge badge-purple">University of Sri Jayewardenepura</span>
                <span className="badge badge-purple">Faculty of Computing</span>
                <span className="badge badge-amber">Group 04 · June 2026</span>
              </div>

              <div className="section-label">OR Case Study 4 – Research Proposal</div>

              <h1 style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: "clamp(36px, 5vw, 64px)",
                fontWeight: 800,
                lineHeight: 1.1,
                marginBottom: 24,
                letterSpacing: "-0.02em",
                color: "var(--accent-primary)",
              }}>
                A Comparative <br/>
                <span style={{ color: "#475569" }}>Financial Analysis</span>
                <br />of Vehicle Financing
              </h1>

              <p style={{
                fontSize: 18, lineHeight: 1.7,
                color: "var(--text-secondary)",
                marginBottom: 40, maxWidth: 600,
              }}>
                An Operational Research approach to monthly vehicle ownership cost modelling
                across five price categories — Rs. 4M to Rs. 20M — with EMI computation,
                bank rate comparison, and sensitivity analysis.
              </p>

              <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                <Link href="/dashboard">
                  <button className="btn-primary" style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15, padding: "13px 26px" }}>
                    View Dashboard <ChevronRight size={16} />
                  </button>
                </Link>
                <Link href="/calculator">
                  <button className="btn-ghost" style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15, padding: "13px 26px" }}>
                    Try Calculator <Calculator size={16} />
                  </button>
                </Link>
              </div>
            </div>

            {/* Stats row */}
            <div className="grid-4" style={{ marginTop: 72 }}>
              {STATS.map(({ value, label, icon: Icon }, idx) => (
                <div key={label} className="card" style={{ padding: "24px", textAlign: "center", background: "var(--bg-surface)" }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: 14,
                    background: "var(--pastel-lavender)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    margin: "0 auto 16px"
                  }}>
                    <Icon size={20} color="#4338ca" />
                  </div>
                  <div style={{ fontSize: 36, fontWeight: 800, fontFamily: "'Space Grotesk', sans-serif", color: "var(--text-primary)" }}>
                    {value}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 500, color: "var(--text-secondary)", marginTop: 4 }}>{label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Features ── */}
        <section style={{ padding: "80px 24px" }}>
          <div style={{ maxWidth: 1280, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: 56 }}>
              <div className="section-label">Research Tools</div>
              <h2 style={{ fontSize: 36, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif" }}>
                What's Inside
              </h2>
              <p style={{ color: "var(--text-secondary)", marginTop: 12, maxWidth: 500, margin: "12px auto 0" }}>
                Four interactive modules covering every aspect of our OR research proposal.
              </p>
            </div>

            <div className="grid-2" style={{ gap: 24 }}>
              {FEATURES.map(({ icon: Icon, title, desc, href, bg, textColor }) => (
                <Link key={href} href={href} style={{ textDecoration: "none" }}>
                  <div className="card" style={{ padding: "32px", cursor: "pointer", height: "100%", background: bg }}>
                    <div style={{
                      width: 50, height: 50, borderRadius: 16,
                      background: "rgba(255,255,255,0.5)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      marginBottom: 20,
                    }}>
                      <Icon size={24} color={textColor} />
                    </div>
                    <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 10, color: "var(--text-primary)" }}>{title}</h3>
                    <p style={{ fontSize: 14, color: "rgba(15,23,42,0.7)", lineHeight: 1.6, fontWeight: 500 }}>{desc}</p>
                    <div style={{
                      display: "flex", alignItems: "center", gap: 6,
                      marginTop: 20, fontSize: 14, fontWeight: 700, color: textColor,
                    }}>
                      Explore <ChevronRight size={16} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ── Abstract ── */}
        <section style={{ padding: "80px 24px" }}>
          <div style={{ maxWidth: 900, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: 40 }}>
              <div className="section-label">Research Abstract</div>
              <h2 style={{ fontSize: 32, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif" }}>
                Study Overview
              </h2>
            </div>
            <div className="glass" style={{ padding: "40px", borderRadius: 24 }}>
              <p style={{ fontSize: 16, lineHeight: 1.85, color: "var(--text-secondary)" }}>
                This proposal outlines a quantitative research study on the comparative financial analysis
                of vehicle financing options available in Sri Lanka, conducted within the framework of
                Operational Research (OR). The study examines <strong style={{ color: "var(--text-primary)" }}>five vehicle price categories—Rs. 4 million,
                Rs. 8 million, Rs. 12 million, Rs. 16 million, and Rs. 20 million</strong>—assuming that
                {" "}<strong style={{ color: "#4338ca" }}>60%</strong> of the vehicle value is financed through a bank loan or leasing facility,
                in direct alignment with the Loan-to-Value (LTV) directive issued by the Central Bank of Sri Lanka (CBSL).
              </p>
              <div className="divider" />
              <p style={{ fontSize: 16, lineHeight: 1.85, color: "var(--text-secondary)" }}>
                The research computes the monthly <strong style={{ color: "var(--text-primary)" }}>Equated Monthly Instalment (EMI)</strong> for each
                price category and integrates additional ownership costs—fuel, insurance, maintenance,
                modification, and other operating expenses—to determine the total monthly financial commitment.
                Findings are communicated through graphical representations, supported by Excel and Python-based
                modelling. A conceptual mobile application, the{" "}
                <strong style={{ color: "#be123c" }}>Vehicle Affordability Planner</strong>, is introduced as
                a practical decision-support tool for prospective vehicle buyers.
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 32 }}>
                {["Vehicle financing", "EMI", "Leasing", "Operational Research", "Sri Lanka", "DSS", "CBSL"].map((k, i) => (
                  <span key={k} className={i % 2 === 0 ? "badge badge-purple" : "badge badge-green"}>{k}</span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── Footer ── */}
        <footer style={{
          borderTop: "1px solid var(--bg-border)",
          padding: "40px 24px",
          textAlign: "center",
          color: "var(--text-muted)",
          fontSize: 13,
          background: "var(--bg-surface)",
        }}>
          <p>OR Case Study 4 · Group 04 · University of Sri Jayewardenepura · Faculty of Computing</p>
          <p style={{ marginTop: 6 }}>Module: Operational Research · June 2026</p>
        </footer>
      </main>
    </>
  );
}
