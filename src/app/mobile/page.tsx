"use client";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import { calcEMI, formatLKR, BANKS, getStaticCosts, VEHICLE_CATEGORIES, LTV_RATIO, DEFAULT_TENURE, calcTotalInterest } from "@/lib/data";
import {
  Home, Calculator, GitCompare, Settings, ChevronRight, ChevronLeft,
  CheckCircle, AlertCircle, TrendingUp, Car, Fuel, Shield,
  Wrench, Smartphone, Star
} from "lucide-react";

type Screen = "home" | "input" | "result" | "compare" | "settings";

function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      width: 375, minHeight: 720,
      background: "#0d1117",
      borderRadius: 44,
      border: "10px solid #1e293b",
      boxShadow: "0 60px 120px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.06), inset 0 0 0 1px rgba(255,255,255,0.04)",
      position: "relative",
      overflow: "hidden",
      display: "flex", flexDirection: "column",
    }}>
      {/* Status bar */}
      <div style={{
        height: 44, background: "rgba(0,0,0,0.3)",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 24px", flexShrink: 0,
      }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: "#f1f5f9" }}>9:41</span>
        <div style={{
          width: 100, height: 24, background: "#000",
          borderRadius: 12, position: "absolute", left: "50%", transform: "translateX(-50%)",
        }} />
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <div style={{ width: 14, height: 8, border: "1.5px solid #f1f5f9", borderRadius: 2, position: "relative" }}>
            <div style={{ width: "80%", height: "100%", background: "#34d399", borderRadius: 1 }} />
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: "auto", scrollbarWidth: "none" }}>
        {children}
      </div>
    </div>
  );
}

function BottomNav({ screen, setScreen }: { screen: Screen; setScreen: (s: Screen) => void }) {
  const items = [
    { id: "home", label: "Home", icon: Home },
    { id: "input", label: "Calculate", icon: Calculator },
    { id: "compare", label: "Compare", icon: GitCompare },
    { id: "settings", label: "Settings", icon: Settings },
  ] as const;

  return (
    <div style={{
      position: "sticky", bottom: 0,
      background: "rgba(13,17,23,0.95)",
      backdropFilter: "blur(20px)",
      borderTop: "1px solid rgba(255,255,255,0.06)",
      display: "grid", gridTemplateColumns: "repeat(4, 1fr)",
      padding: "8px 0 20px",
    }}>
      {items.map(({ id, label, icon: Icon }) => {
        const active = screen === id;
        return (
          <button key={id} onClick={() => setScreen(id)} style={{
            background: "none", border: "none", cursor: "pointer",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
            padding: "6px",
          }}>
            <div style={{
              width: 32, height: 32, borderRadius: 10,
              background: active ? "rgba(129,140,248,0.2)" : "transparent",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.2s",
            }}>
              <Icon size={18} color={active ? "#818cf8" : "#475569"} />
            </div>
            <span style={{ fontSize: 9, fontWeight: 600, color: active ? "#818cf8" : "#475569", letterSpacing: "0.02em" }}>
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// ─── Screens ──────────────────────────────────────────────────────────────────
function HomeScreen({ setScreen }: { setScreen: (s: Screen) => void }) {
  return (
    <div style={{ padding: "24px 20px" }}>
      {/* App header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 11, color: "#6366f1", fontWeight: 700, letterSpacing: "0.12em", marginBottom: 4 }}>
          VEHICLE AFFORDABILITY PLANNER
        </div>
        <div style={{ fontSize: 22, fontWeight: 800, fontFamily: "'Space Grotesk', sans-serif", lineHeight: 1.2 }}>
          Smart Vehicle
          <span style={{ display: "block", background: "linear-gradient(135deg, #818cf8, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            Finance Planner
          </span>
        </div>
        <div style={{ fontSize: 12, color: "#64748b", marginTop: 6 }}>Powered by OR Research · USJ Group 04</div>
      </div>

      {/* Quick actions */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
        {[
          { label: "EMI Calculator", sub: "Compute monthly cost", icon: Calculator, color: "#818cf8", screen: "input" as Screen },
          { label: "Bank Compare", sub: "8 major banks", icon: GitCompare, color: "#a78bfa", screen: "compare" as Screen },
        ].map(({ label, sub, icon: Icon, color, screen }) => (
          <button key={label} onClick={() => setScreen(screen)} style={{
            background: `${color}12`, border: `1px solid ${color}25`,
            borderRadius: 16, padding: "18px 14px", cursor: "pointer", textAlign: "left",
            transition: "all 0.2s",
          }}>
            <Icon size={22} color={color} style={{ marginBottom: 10 }} />
            <div style={{ fontSize: 13, fontWeight: 700, color: "#f1f5f9", marginBottom: 3 }}>{label}</div>
            <div style={{ fontSize: 10, color: "#64748b" }}>{sub}</div>
          </button>
        ))}
      </div>

      {/* Market snapshot */}
      <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 16, padding: "16px" }}>
        <div style={{ fontSize: 10, fontWeight: 700, color: "#64748b", letterSpacing: "0.1em", marginBottom: 12 }}>MARKET SNAPSHOT · 2025–2026</div>
        {[
          { label: "CBSL Prime Rate", value: "9.35%", color: "#6ee7b7" },
          { label: "Bank Loan Range", value: "11–14%", color: "#818cf8" },
          { label: "Leasing Range", value: "11.5–13.5%", color: "#7dd3fc" },
          { label: "CBSL LTV Cap", value: "60%", color: "#fcd34d" },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ fontSize: 12, color: "#94a3b8" }}>{label}</span>
            <span style={{ fontSize: 12, fontWeight: 700, color }}>{value}</span>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 20 }}>
        <button onClick={() => setScreen("input")} style={{
          width: "100%", padding: "14px",
          background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
          border: "none", borderRadius: 14, color: "white",
          fontSize: 14, fontWeight: 700, cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        }}>
          Get Started <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

function InputScreen({ setScreen }: { setScreen: (s: Screen) => void }) {
  const [price, setPrice] = useState(12_000_000);
  const [rate, setRate] = useState(12.5);
  const [tenure, setTenure] = useState(60);

  const PRESETS = [4, 8, 12, 16, 20];

  return (
    <div style={{ padding: "20px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
        <div style={{ fontSize: 16, fontWeight: 800 }}>Calculate Affordability</div>
      </div>

      {/* Vehicle price */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: "#64748b", letterSpacing: "0.08em", marginBottom: 10 }}>
          VEHICLE PRICE
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
          {PRESETS.map(p => (
            <button key={p} onClick={() => setPrice(p * 1_000_000)} style={{
              padding: "6px 12px", borderRadius: 8, fontSize: 11, fontWeight: 600,
              border: "1px solid",
              borderColor: price === p * 1_000_000 ? "#818cf8" : "rgba(255,255,255,0.08)",
              background: price === p * 1_000_000 ? "rgba(129,140,248,0.2)" : "rgba(255,255,255,0.03)",
              color: price === p * 1_000_000 ? "#a5b4fc" : "#64748b", cursor: "pointer",
            }}>Rs. {p}M</button>
          ))}
        </div>
        <div style={{
          padding: "14px 16px", borderRadius: 12,
          background: "rgba(129,140,248,0.08)", border: "1px solid rgba(129,140,248,0.2)",
          display: "flex", justifyContent: "space-between",
        }}>
          <span style={{ fontSize: 12, color: "#94a3b8" }}>Selected Price</span>
          <span style={{ fontSize: 14, fontWeight: 800, color: "#a5b4fc" }}>{formatLKR(price, true)}</span>
        </div>
      </div>

      {/* Rate */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: "#64748b", letterSpacing: "0.08em" }}>INTEREST RATE</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: "#818cf8" }}>{rate}% p.a.</span>
        </div>
        <input type="range" min={9} max={15} step={0.5} value={rate}
          onChange={e => setRate(Number(e.target.value))} className="slider"
          style={{ "--progress": `${((rate - 9) / 6) * 100}%` } as React.CSSProperties} />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 9, color: "#475569", marginTop: 4 }}>
          <span>9%</span><span>15%</span>
        </div>
      </div>

      {/* Tenure */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: "#64748b", letterSpacing: "0.08em" }}>LOAN TENURE</span>
          <span style={{ fontSize: 13, fontWeight: 700, color: "#818cf8" }}>{tenure} months</span>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {[24, 36, 48, 60, 72, 84].map(t => (
            <button key={t} onClick={() => setTenure(t)} style={{
              flex: 1, padding: "7px 0", borderRadius: 8, fontSize: 10, fontWeight: 600,
              border: "1px solid",
              borderColor: tenure === t ? "#818cf8" : "rgba(255,255,255,0.08)",
              background: tenure === t ? "rgba(129,140,248,0.2)" : "rgba(255,255,255,0.03)",
              color: tenure === t ? "#a5b4fc" : "#64748b", cursor: "pointer",
            }}>{t}mo</button>
          ))}
        </div>
      </div>

      {/* LTV info */}
      <div style={{
        padding: "10px 14px", borderRadius: 10, marginBottom: 20,
        background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.2)",
        fontSize: 11, color: "#fde68a", display: "flex", gap: 8, alignItems: "center",
      }}>
        <AlertCircle size={13} />
        CBSL mandates 60% LTV · Down payment required: {formatLKR(price * 0.4, true)}
      </div>

      <button onClick={() => setScreen("result")} style={{
        width: "100%", padding: "15px",
        background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
        border: "none", borderRadius: 14, color: "white",
        fontSize: 14, fontWeight: 700, cursor: "pointer",
        display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
      }}>
        Calculate <ChevronRight size={16} />
      </button>
    </div>
  );
}

function ResultScreen({ setScreen }: { setScreen: (s: Screen) => void }) {
  const price = 12_000_000;
  const rate = 12.5;
  const tenure = 60;
  const principal = price * LTV_RATIO;
  const emi = calcEMI(principal, rate, tenure);
  const totalInterest = calcTotalInterest(emi, tenure, principal);
  const costs = getStaticCosts(2);
  const total = emi + costs.fuel + costs.insurance + costs.maintenance + costs.modification + costs.other;

  const items = [
    { label: "EMI", value: emi, icon: Car, color: "#818cf8" },
    { label: "Fuel", value: Math.round(costs.fuel), icon: Fuel, color: "#7dd3fc" },
    { label: "Insurance", value: Math.round(costs.insurance), icon: Shield, color: "#6ee7b7" },
    { label: "Maintenance", value: Math.round(costs.maintenance), icon: Wrench, color: "#fcd34d" },
  ];

  const affordability = total / 150_000 * 100; // assume 150K income
  const isAffordable = affordability < 40;

  return (
    <div style={{ padding: "20px" }}>
      <button onClick={() => setScreen("input")} style={{
        background: "none", border: "none", color: "#64748b", cursor: "pointer",
        display: "flex", alignItems: "center", gap: 6, fontSize: 12, marginBottom: 20,
      }}>
        <ChevronLeft size={14} /> Back
      </button>

      {/* Big number */}
      <div style={{
        background: "linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.1))",
        border: "1px solid rgba(129,140,248,0.25)", borderRadius: 20,
        padding: "24px", textAlign: "center", marginBottom: 20,
      }}>
        <div style={{ fontSize: 11, color: "#6366f1", fontWeight: 700, letterSpacing: "0.1em", marginBottom: 6 }}>
          MONTHLY EMI · RS. 12M VEHICLE
        </div>
        <div style={{ fontSize: 38, fontWeight: 900, fontFamily: "'Space Grotesk', sans-serif", background: "linear-gradient(135deg, #818cf8, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          {formatLKR(emi)}
        </div>
        <div style={{ fontSize: 11, color: "#64748b", marginTop: 6 }}>
          @ 12.5% p.a. · 60 months · 60% LTV
        </div>
      </div>

      {/* Cost breakdown */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: "#64748b", letterSpacing: "0.08em", marginBottom: 10 }}>
          MONTHLY COST BREAKDOWN
        </div>
        {items.map(({ label, value, icon: Icon, color }) => (
          <div key={label} style={{
            display: "flex", alignItems: "center", gap: 12, marginBottom: 10,
            padding: "10px 12px", borderRadius: 10,
            background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.04)",
          }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: `${color}18`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon size={15} color={color} />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#f1f5f9" }}>{label}</div>
              <div style={{ height: 3, borderRadius: 2, background: "rgba(255,255,255,0.06)", marginTop: 4 }}>
                <div style={{ width: `${(value / total) * 100}%`, height: "100%", borderRadius: 2, background: color }} />
              </div>
            </div>
            <div style={{ fontSize: 12, fontWeight: 700, color }}>{formatLKR(value, true)}</div>
          </div>
        ))}
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "12px 14px", borderRadius: 10,
          background: "rgba(129,140,248,0.1)", border: "1px solid rgba(129,140,248,0.25)",
          marginTop: 8,
        }}>
          <span style={{ fontSize: 13, fontWeight: 700 }}>Total Monthly Cost</span>
          <span style={{ fontSize: 15, fontWeight: 800, color: "#818cf8" }}>{formatLKR(total)}</span>
        </div>
      </div>

      {/* Affordability indicator */}
      <div style={{
        padding: "14px", borderRadius: 12,
        background: isAffordable ? "rgba(52,211,153,0.08)" : "rgba(248,113,113,0.08)",
        border: `1px solid ${isAffordable ? "rgba(52,211,153,0.25)" : "rgba(248,113,113,0.25)"}`,
        marginBottom: 16,
      }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
          {isAffordable ? <CheckCircle size={14} color="#34d399" /> : <AlertCircle size={14} color="#f87171" />}
          <span style={{ fontSize: 12, fontWeight: 700, color: isAffordable ? "#6ee7b7" : "#fca5a5" }}>
            Affordability Check
          </span>
        </div>
        <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 8 }}>
          Based on assumed Rs. 150,000 monthly income · Recommended ≤ 40% income
        </div>
        <div style={{ height: 6, borderRadius: 3, background: "rgba(255,255,255,0.06)" }}>
          <div style={{
            width: `${Math.min(affordability, 100)}%`, height: "100%", borderRadius: 3,
            background: isAffordable ? "#34d399" : "#f87171", transition: "width 0.5s ease",
          }} />
        </div>
        <div style={{ fontSize: 11, color: "#64748b", marginTop: 4 }}>
          {affordability.toFixed(1)}% of income · Total interest: {formatLKR(totalInterest, true)}
        </div>
      </div>

      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={() => setScreen("compare")} style={{
          flex: 1, padding: "12px",
          background: "rgba(129,140,248,0.15)", border: "1px solid rgba(129,140,248,0.3)",
          borderRadius: 12, color: "#a5b4fc", fontSize: 13, fontWeight: 600, cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
        }}>
          <GitCompare size={14} /> Compare Banks
        </button>
        <button onClick={() => setScreen("input")} style={{
          flex: 1, padding: "12px",
          background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
          border: "none", borderRadius: 12, color: "white", fontSize: 13, fontWeight: 600, cursor: "pointer",
        }}>
          Recalculate
        </button>
      </div>
    </div>
  );
}

function CompareScreen() {
  const price = 12_000_000;
  const principal = price * LTV_RATIO;

  const topBanks = BANKS.slice(0, 5).map(b => {
    const rate = (b.rateMin + b.rateMax) / 2;
    return { ...b, rate, emi: calcEMI(principal, rate, DEFAULT_TENURE) };
  }).sort((a, b) => a.emi - b.emi);

  return (
    <div style={{ padding: "20px" }}>
      <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 4 }}>Bank Comparison</div>
      <div style={{ fontSize: 11, color: "#64748b", marginBottom: 20 }}>Rs. 12M vehicle · 60-month tenure</div>

      {topBanks.map((bank, idx) => (
        <div key={bank.id} style={{
          padding: "14px", borderRadius: 12, marginBottom: 10,
          background: idx === 0 ? "rgba(129,140,248,0.1)" : "rgba(255,255,255,0.02)",
          border: `1px solid ${idx === 0 ? "rgba(129,140,248,0.3)" : "rgba(255,255,255,0.05)"}`,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              {idx === 0 && <Star size={12} color="#fbbf24" fill="#fbbf24" />}
              <span style={{ fontSize: 13, fontWeight: 700, color: idx === 0 ? "#a5b4fc" : "#f1f5f9" }}>{bank.shortName}</span>
              <span style={{ fontSize: 9, padding: "2px 7px", borderRadius: 6, background: "rgba(255,255,255,0.06)", color: "#64748b" }}>{bank.type}</span>
            </div>
            <span style={{ fontSize: 14, fontWeight: 800, color: bank.color }}>{formatLKR(bank.emi, true)}</span>
          </div>
          <div style={{ display: "flex", gap: 16 }}>
            <span style={{ fontSize: 11, color: "#64748b" }}>Rate: <strong style={{ color: "#94a3b8" }}>{bank.rateMin}–{bank.rateMax}%</strong></span>
            <span style={{ fontSize: 11, color: "#64748b" }}>Max: <strong style={{ color: "#94a3b8" }}>{bank.maxTenure}mo</strong></span>
          </div>
          <div style={{ height: 4, borderRadius: 2, background: "rgba(255,255,255,0.05)", marginTop: 8 }}>
            <div style={{
              width: `${(1 - (bank.emi - topBanks[0].emi) / (topBanks[topBanks.length-1].emi - topBanks[0].emi + 1)) * 100}%`,
              height: "100%", borderRadius: 2, background: bank.color,
            }} />
          </div>
        </div>
      ))}

      <div style={{
        marginTop: 16, padding: "12px 14px", borderRadius: 10,
        background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.2)",
        fontSize: 11, color: "#6ee7b7", display: "flex", gap: 8, alignItems: "center",
      }}>
        <TrendingUp size={13} />
        Best deal: {topBanks[0].name} saves Rs. {Math.round(topBanks[topBanks.length-1].emi - topBanks[0].emi).toLocaleString()}/month vs highest rate
      </div>
    </div>
  );
}

function SettingsScreen() {
  return (
    <div style={{ padding: "20px" }}>
      <div style={{ fontSize: 14, fontWeight: 800, marginBottom: 20 }}>Settings</div>
      {[
        { label: "Monthly Income", value: "Rs. 150,000" },
        { label: "Currency", value: "LKR (Rs.)" },
        { label: "Default Tenure", value: "60 months" },
        { label: "LTV Ratio", value: "60% (CBSL)" },
        { label: "Benchmark Rate", value: "9.35% (CBSL)" },
      ].map(({ label, value }) => (
        <div key={label} style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "14px 16px", borderRadius: 10, marginBottom: 8,
          background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.05)",
        }}>
          <span style={{ fontSize: 13, color: "#94a3b8" }}>{label}</span>
          <span style={{ fontSize: 13, fontWeight: 600, color: "#f1f5f9" }}>{value}</span>
        </div>
      ))}
      <div style={{
        marginTop: 16, padding: "14px", borderRadius: 12, textAlign: "center",
        background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)",
      }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#818cf8", marginBottom: 4 }}>
          Vehicle Affordability Planner
        </div>
        <div style={{ fontSize: 11, color: "#475569" }}>
          Conceptual DSS Mobile Application
        </div>
        <div style={{ fontSize: 11, color: "#475569", marginTop: 4 }}>
          OR Case Study 4 · USJ Group 04 · June 2026
        </div>
      </div>
    </div>
  );
}

export default function MobilePage() {
  const [screen, setScreen] = useState<Screen>("home");

  return (
    <>
      <Navbar />
      <main style={{ paddingTop: 80, padding: "80px 24px 60px" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto" }}>

          {/* ── Header ── */}
          <div style={{ marginBottom: 48 }}>
            <div className="section-label">DSS Concept Design</div>
            <h1 style={{ fontSize: 28, fontWeight: 800, fontFamily: "'Space Grotesk', sans-serif", marginBottom: 8, display: "flex", alignItems: "center", gap: 12 }}>
              <Smartphone size={28} color="#818cf8" /> Vehicle Affordability Planner
            </h1>
            <p style={{ color: "var(--text-secondary)", fontSize: 14, maxWidth: 600 }}>
              Conceptual mobile DSS application introduced in Section 6.6 of the research proposal.
              Interactive prototype built with React — not a deployed product.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "400px 1fr", gap: 48, alignItems: "start" }}>

            {/* ── Phone ── */}
            <div style={{ display: "flex", justifyContent: "center" }}>
              <PhoneFrame>
                {screen === "home"    && <HomeScreen setScreen={setScreen} />}
                {screen === "input"   && <InputScreen setScreen={setScreen} />}
                {screen === "result"  && <ResultScreen setScreen={setScreen} />}
                {screen === "compare" && <CompareScreen />}
                {screen === "settings" && <SettingsScreen />}
                <BottomNav screen={screen} setScreen={setScreen} />
              </PhoneFrame>
            </div>

            {/* ── Feature spec ── */}
            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              <div className="card" style={{ padding: "24px" }}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 16 }}>📱 App Feature Specification</div>
                <div style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 16 }}>
                  As proposed in Section 6.6 of the research proposal, the Vehicle Affordability Planner includes:
                </div>
                {[
                  { num: "1", title: "Input Fields", desc: "Vehicle price, preferred lending institution, loan tenure, and monthly income" },
                  { num: "2", title: "EMI Computation", desc: "Automatic computation using Equation (1) with itemised monthly ownership cost breakdown" },
                  { num: "3", title: "Bank Comparison", desc: "Side-by-side comparison of bank loan vs. leasing options from 8 institutions" },
                  { num: "4", title: "Affordability Indicator", desc: "Traffic-light system based on user's estimated monthly income (≤40% rule)" },
                  { num: "5", title: "Graphical Outputs", desc: "Pie chart of cost components and bar chart of total cost by institution" },
                ].map(({ num, title, desc }) => (
                  <div key={num} style={{
                    display: "flex", gap: 14, padding: "12px 0",
                    borderBottom: "1px solid rgba(255,255,255,0.04)",
                  }}>
                    <div style={{
                      width: 24, height: 24, borderRadius: 6,
                      background: "rgba(129,140,248,0.2)", border: "1px solid rgba(129,140,248,0.3)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 11, fontWeight: 800, color: "#818cf8", flexShrink: 0,
                    }}>{num}</div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "#f1f5f9", marginBottom: 3 }}>{title}</div>
                      <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>{desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Screen navigator */}
              <div className="card" style={{ padding: "24px" }}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 14 }}>🗺️ Screen Navigation</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {[
                    { id: "home",     label: "Home Screen",    icon: Home,       color: "#818cf8" },
                    { id: "input",    label: "Input / Setup",  icon: Calculator, color: "#a78bfa" },
                    { id: "result",   label: "Results View",   icon: TrendingUp, color: "#7dd3fc" },
                    { id: "compare",  label: "Bank Comparison",icon: GitCompare, color: "#6ee7b7" },
                    { id: "settings", label: "Settings",       icon: Settings,   color: "#fcd34d" },
                  ].map(({ id, label, icon: Icon, color }) => (
                    <button key={id} onClick={() => setScreen(id as Screen)} style={{
                      padding: "12px", borderRadius: 10, cursor: "pointer",
                      border: "1px solid",
                      borderColor: screen === id ? color : "rgba(255,255,255,0.06)",
                      background: screen === id ? `${color}15` : "rgba(255,255,255,0.02)",
                      display: "flex", alignItems: "center", gap: 8, textAlign: "left",
                    }}>
                      <Icon size={14} color={color} />
                      <span style={{ fontSize: 11, fontWeight: 600, color: screen === id ? color : "#94a3b8" }}>{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Tech note */}
              <div style={{
                padding: "14px 18px", borderRadius: 10,
                background: "rgba(251,191,36,0.06)", border: "1px solid rgba(251,191,36,0.15)",
              }}>
                <div style={{ display: "flex", gap: 8, marginBottom: 6 }}>
                  <AlertCircle size={14} color="#fbbf24" />
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#fde68a" }}>Prototype Disclaimer</span>
                </div>
                <p style={{ fontSize: 11, color: "#94a3b8", lineHeight: 1.6 }}>
                  This is a conceptual interactive prototype as specified in the research proposal (Section 4.2 Limitations).
                  It does not represent a fully developed or deployable product. Cost estimates are based on benchmark data
                  from CBSL, IRCSL, and CPC sources.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
