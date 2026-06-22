"use client";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar,
} from "recharts";
import {
  BANKS, VEHICLE_CATEGORIES, VEHICLE_LABELS, LTV_RATIO, DEFAULT_TENURE,
  calcEMI, calcTotalInterest, calcNPV, formatLKR, CBSL_BENCHMARK,
} from "@/lib/data";
import { ChevronUp, ChevronDown, Star, TrendingDown, Award } from "lucide-react";

type SortKey = "name" | "rateMin" | "rateMax" | "maxTenure" | "emi12M" | "totalInterest12M" | "npv12M";

export default function ComparisonPage() {
  const [sortKey, setSortKey] = useState<SortKey>("rateMin");
  const [sortAsc, setSortAsc] = useState(true);
  const [activeCategory, setActiveCategory] = useState(2); // default Rs. 12M

  const vehiclePrice = VEHICLE_CATEGORIES[activeCategory];
  const principal = vehiclePrice * LTV_RATIO;

  // Enrich banks with computed values
  const enriched = BANKS.map(bank => {
    const rate = (bank.rateMin + bank.rateMax) / 2;
    const emi = calcEMI(principal, rate, DEFAULT_TENURE);
    const totalInterest = calcTotalInterest(emi, DEFAULT_TENURE, principal);
    const npv = calcNPV(emi, DEFAULT_TENURE, CBSL_BENCHMARK);
    return { ...bank, rate, emi12M: emi, totalInterest12M: totalInterest, npv12M: npv };
  });

  const sorted = [...enriched].sort((a, b) => {
    const va = a[sortKey as keyof typeof a];
    const vb = b[sortKey as keyof typeof b];
    if (typeof va === "number" && typeof vb === "number") {
      return sortAsc ? va - vb : vb - va;
    }
    return sortAsc
      ? String(va).localeCompare(String(vb))
      : String(vb).localeCompare(String(va));
  });

  const best = sorted[0];

  const handleSort = (key: SortKey) => {
    if (key === sortKey) setAsc(!sortAsc);
    else { setSortKey(key); setAsc(true); }
  };
  const [, setAsc] = useState(true);
  const toggle = (key: SortKey) => {
    if (key === sortKey) { setSortAsc(p => !p); }
    else { setSortKey(key); setSortAsc(true); }
  };

  void handleSort; // suppress unused warning

  // Bar chart data
  const barData = enriched.map(b => ({
    name: b.shortName,
    EMI: Math.round(b.emi12M),
    "Total Interest": Math.round(b.totalInterest12M),
    color: b.color,
  }));

  // Radar chart – normalised scores
  const radarData = [
    { subject: "Low Rate", ...Object.fromEntries(enriched.map(b => [b.shortName, (15 - b.rate) * 10])) },
    { subject: "Long Tenure", ...Object.fromEntries(enriched.map(b => [b.shortName, b.maxTenure])) },
    { subject: "Low EMI", ...Object.fromEntries(enriched.map(b => [b.shortName, Math.round(1e6 / b.emi12M * 100)])) },
    { subject: "Low NPV", ...Object.fromEntries(enriched.map(b => [b.shortName, Math.round(1e7 / b.npv12M * 100)])) },
  ];

  return (
    <>
      <Navbar />
      <main style={{ paddingTop: 80, padding: "80px 24px 60px", maxWidth: 1280, margin: "0 auto" }}>

        {/* ── Header ── */}
        <div style={{ marginBottom: 36 }}>
          <div className="section-label">Primary Survey Data</div>
          <h1 style={{ fontSize: 28, fontWeight: 800, fontFamily: "'Space Grotesk', sans-serif", marginBottom: 8, display: "flex", alignItems: "center", gap: 12 }}>
            Bank Rate Comparison
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
            Vehicle loan &amp; leasing rates from 8 major Sri Lankan financial institutions · Indicative 2025–2026 data
          </p>
        </div>

        {/* ── Category Selector ── */}
        <div style={{ display: "flex", gap: 8, marginBottom: 28, flexWrap: "wrap" }}>
          {VEHICLE_LABELS.map((l, i) => (
            <button key={l} onClick={() => setActiveCategory(i)} style={{
              padding: "10px 20px", borderRadius: 10,
              border: "1px solid",
              borderColor: activeCategory === i ? "var(--accent-primary)" : "var(--bg-border)",
              background: activeCategory === i ? "var(--accent-primary)" : "#ffffff",
              color: activeCategory === i ? "#ffffff" : "var(--text-secondary)",
              fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "all 0.2s",
              boxShadow: activeCategory === i ? "0 4px 12px rgba(79, 70, 229, 0.2)" : "0 2px 4px rgba(0,0,0,0.02)",
            }}>
              {l}
            </button>
          ))}
          <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-muted)", alignSelf: "center", marginLeft: 12 }}>
            Vehicle price · Loan: {formatLKR(principal, true)} @ 60% LTV
          </span>
        </div>

        {/* ── Best pick highlight ── */}
        <div style={{
          display: "flex", gap: 12, alignItems: "center",
          padding: "16px 24px", borderRadius: 14,
          background: "var(--pastel-mint)",
          marginBottom: 24,
        }}>
          <div style={{ background: "rgba(255,255,255,0.6)", padding: 8, borderRadius: 10 }}>
            <Award size={20} color="#047857" />
          </div>
          <span style={{ fontSize: 14, fontWeight: 500, color: "#047857" }}>
            <strong style={{ fontWeight: 800 }}>Best Rate:</strong> {best.name} · {best.rateMin}–{best.rateMax}% p.a. ·
            EMI: <strong style={{ fontWeight: 800 }}>{formatLKR(best.emi12M)}</strong> · Total Interest: <strong style={{ fontWeight: 800 }}>{formatLKR(best.totalInterest12M, true)}</strong>
          </span>
        </div>

        {/* ── Charts Row ── */}
        <div className="grid-2" style={{ marginBottom: 28 }}>
          <div className="card" style={{ padding: "24px" }}>
            <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 4, color: "var(--text-primary)" }}>EMI &amp; Total Interest by Bank</div>
            <div style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 20 }}>
              {VEHICLE_LABELS[activeCategory]} vehicle · Loan: {formatLKR(principal, true)} · 60-month tenure
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "var(--text-secondary)", fontSize: 11, fontWeight: 500 }} axisLine={false} tickLine={false} dy={10} />
                <YAxis tickFormatter={v => `${Math.round(v/1000)}K`} tick={{ fill: "var(--text-secondary)", fontSize: 11, fontWeight: 500 }} axisLine={false} tickLine={false} dx={-10} />
                <Tooltip formatter={(v: number) => formatLKR(v)} contentStyle={{
                  background: "#ffffff", border: "1px solid var(--bg-border)", borderRadius: 12, fontSize: 12, fontWeight: 600, color: "var(--text-primary)", boxShadow: "0 4px 16px rgba(0,0,0,0.06)"
                }} cursor={{ fill: 'rgba(0,0,0,0.02)' }} />
                <Legend wrapperStyle={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 500, paddingTop: 10 }} />
                <Bar dataKey="EMI" fill="#4f46e5" radius={[4,4,0,0]} />
                <Bar dataKey="Total Interest" fill="#f43f5e" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card" style={{ padding: "24px" }}>
            <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 4, color: "var(--text-primary)" }}>Multi-Metric Radar Comparison</div>
            <div style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 20 }}>
              Normalised scores · Higher = better · Top 4 banks shown
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(0,0,0,0.08)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: "var(--text-secondary)", fontSize: 11, fontWeight: 600 }} />
                {enriched.slice(0, 4).map(b => (
                  <Radar key={b.id} name={b.shortName} dataKey={b.shortName}
                    stroke={b.color} fill={b.color} fillOpacity={0.15} strokeWidth={2} />
                ))}
                <Legend wrapperStyle={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 500, paddingTop: 10 }} />
                <Tooltip contentStyle={{
                  background: "#ffffff", border: "1px solid var(--bg-border)", borderRadius: 12, fontSize: 12, fontWeight: 600, color: "var(--text-primary)", boxShadow: "0 4px 16px rgba(0,0,0,0.06)"
                }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── Main Table ── */}
        <div className="card" style={{ padding: "24px" }}>
          <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 4, color: "var(--text-primary)" }}>Detailed Rate Comparison Table</div>
          <div style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 20 }}>
            Click column headers to sort · All EMI/interest computed for {VEHICLE_LABELS[activeCategory]} vehicle
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {[
                    { key: "name", label: "Institution" },
                    { key: "type", label: "Type" },
                    { key: "rateMin", label: "Rate Min" },
                    { key: "rateMax", label: "Rate Max" },
                    { key: "maxTenure", label: "Max Tenure" },
                    { key: "emi12M", label: `EMI (${VEHICLE_LABELS[activeCategory]})` },
                    { key: "totalInterest12M", label: "Total Interest" },
                    { key: "npv12M", label: `NPV @${CBSL_BENCHMARK}%` },
                  ].map(({ key, label }) => (
                    <th key={key} style={{ cursor: "pointer", userSelect: "none", whiteSpace: "nowrap" }}
                      onClick={() => toggle(key as SortKey)}>
                      <span style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 700, color: sortKey === key ? "var(--accent-primary)" : "var(--text-secondary)" }}>
                        {label}
                        {sortKey === key
                          ? (sortAsc ? <ChevronUp size={14} /> : <ChevronDown size={14} />)
                          : <ChevronDown size={14} color="var(--text-muted)" />}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sorted.map((bank, idx) => (
                  <tr key={bank.id}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: 10,
                          background: `${bank.color}1a`, display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: 11, fontWeight: 800, color: bank.color,
                        }}>
                          {bank.shortName.slice(0, 3).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>{bank.name}</div>
                        </div>
                        {idx === 0 && <Star size={16} color="#f59e0b" fill="#f59e0b" />}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${bank.type === "Leasing" ? "badge-purple" : bank.type === "Loan" ? "badge-green" : "badge-amber"}`} style={{ fontSize: 11 }}>
                        {bank.type}
                      </span>
                    </td>
                    <td style={{ fontWeight: 700, color: "#10b981" }}>{bank.rateMin}%</td>
                    <td style={{ fontWeight: 700, color: "#f59e0b" }}>{bank.rateMax}%</td>
                    <td style={{ fontWeight: 500, color: "var(--text-secondary)" }}>{bank.maxTenure} mo</td>
                    <td style={{ fontWeight: 800, color: "#4f46e5" }}>{formatLKR(bank.emi12M)}</td>
                    <td style={{ color: "#f43f5e", fontWeight: 600 }}>{formatLKR(bank.totalInterest12M, true)}</td>
                    <td style={{ fontWeight: 500 }}>{formatLKR(bank.npv12M, true)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Loan vs Leasing summary */}
          <div style={{ marginTop: 28 }}>
            <div className="divider" style={{ background: "var(--bg-border)", height: 1, margin: "24px 0" }} />
            <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 16 }}>
              <TrendingDown size={18} color="#047857" />
              <span style={{ fontSize: 14, fontWeight: 800, color: "var(--text-primary)" }}>Loan vs. Leasing – Average Comparison</span>
            </div>
            <div className="grid-2" style={{ gap: 16 }}>
              {["Loan", "Leasing"].map(type => {
                const banks = enriched.filter(b => b.type === type || b.type === "Both");
                const avgRate = banks.reduce((s, b) => s + b.rate, 0) / banks.length;
                const avgEMI = banks.reduce((s, b) => s + b.emi12M, 0) / banks.length;
                const avgInterest = banks.reduce((s, b) => s + b.totalInterest12M, 0) / banks.length;
                return (
                  <div key={type} style={{
                    padding: "16px 20px", borderRadius: 12,
                    background: type === "Leasing" ? "var(--pastel-lavender)" : "var(--pastel-mint)",
                    border: "none",
                  }}>
                    <div style={{ fontSize: 13, fontWeight: 800, marginBottom: 12, color: type === "Leasing" ? "#4338ca" : "#047857" }}>
                      {type} Average ({VEHICLE_LABELS[activeCategory]})
                    </div>
                    <div style={{ fontSize: 14, color: "var(--text-secondary)", fontWeight: 500, marginBottom: 4 }}>Avg Rate: <strong style={{ color: "var(--text-primary)", fontWeight: 700 }}>{avgRate.toFixed(2)}%</strong></div>
                    <div style={{ fontSize: 14, color: "var(--text-secondary)", fontWeight: 500, marginBottom: 4 }}>Avg EMI: <strong style={{ color: "var(--text-primary)", fontWeight: 700 }}>{formatLKR(avgEMI)}</strong></div>
                    <div style={{ fontSize: 14, color: "var(--text-secondary)", fontWeight: 500 }}>Avg Total Interest: <strong style={{ color: "var(--text-primary)", fontWeight: 700 }}>{formatLKR(avgInterest, true)}</strong></div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
