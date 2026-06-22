"use client";
import { useState } from "react";
import Navbar from "@/components/Navbar";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, Cell, PieChart, Pie, AreaChart, Area,
} from "recharts";
import {
  VEHICLE_LABELS, CBSL_BENCHMARK,
  calcEMI, calcTotalInterest, calcNPV, formatLKR,
  VEHICLE_CATEGORIES, LTV_RATIO, DEFAULT_TENURE,
  getStaticCosts,
} from "@/lib/data";
import { TrendingUp, DollarSign, Percent, BarChart3 } from "lucide-react";

const RATE_SCENARIOS = [10, 11, 11.5, 12, 12.5, 13, 13.5, 14, 15];
const BASE_RATE = 12.5;

// ─── Build stacked bar data (formula-based) ──────────────────────────────────
function buildStackedData(rate: number) {
  return VEHICLE_CATEGORIES.map((price, i) => {
    const principal = price * LTV_RATIO;
    const emi = calcEMI(principal, rate, DEFAULT_TENURE);
    const c = getStaticCosts(i);
    return {
      category: VEHICLE_LABELS[i],
      emi: Math.round(emi),
      fuel: Math.round(c.fuel),
      insurance: Math.round(c.insurance),
      maintenance: Math.round(c.maintenance),
      modification: c.modification,
      other: c.other,
      total: Math.round(emi + c.fuel + c.insurance + c.maintenance + c.modification + c.other),
    };
  });
}

// ─── Sensitivity heatmap data (formula-based) ────────────────────────────────
function buildSensitivityData() {
  return RATE_SCENARIOS.map(rate => {
    const row: Record<string, number | string> = { rate: `${rate}%` };
    VEHICLE_CATEGORIES.forEach((price, i) => {
      const principal = price * LTV_RATIO;
      const emi = calcEMI(principal, rate, DEFAULT_TENURE);
      const c = getStaticCosts(i);
      row[VEHICLE_LABELS[i]] = Math.round(emi + c.fuel + c.insurance + c.maintenance + c.modification + c.other);
    });
    return row;
  });
}

// ─── EMI line chart data ──────────────────────────────────────────────────────
function buildEMILineData() {
  return RATE_SCENARIOS.map(rate => {
    const row: Record<string, number | string> = { rate: `${rate}%` };
    VEHICLE_CATEGORIES.forEach((price, i) => {
      const principal = price * LTV_RATIO;
      row[VEHICLE_LABELS[i]] = Math.round(calcEMI(principal, rate, DEFAULT_TENURE));
    });
    return row;
  });
}

const COLORS = ["#4338ca", "#7e22ce", "#0369a1", "#047857", "#b45309"];
const STACK_COLORS = {
  emi: "#4f46e5",
  fuel: "#0ea5e9",
  insurance: "#10b981",
  maintenance: "#f59e0b",
  modification: "#f97316",
  other: "#ef4444",
};

// ─── Custom Tooltip ───────────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) => {
  if (!active || !payload) return null;
  return (
    <div style={{
      background: "#ffffff", border: "1px solid var(--bg-border)",
      borderRadius: 12, padding: "12px 16px", minWidth: 180,
      boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
    }}>
      <div style={{ fontSize: 12, color: "var(--text-secondary)", marginBottom: 8, fontWeight: 600 }}>{label}</div>
      {payload.map((p) => (
        <div key={p.name} style={{ display: "flex", justifyContent: "space-between", gap: 16, fontSize: 12, marginBottom: 4 }}>
          <span style={{ color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: 6, fontWeight: 500 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: p.color, display: "inline-block" }} />
            {p.name}
          </span>
          <span style={{ fontWeight: 700, color: "var(--text-primary)" }}>{formatLKR(p.value)}</span>
        </div>
      ))}
      {payload.length > 1 && (
        <div style={{ borderTop: "1px solid var(--bg-border)", marginTop: 8, paddingTop: 8, display: "flex", justifyContent: "space-between", fontSize: 12 }}>
          <span style={{ color: "var(--text-secondary)", fontWeight: 600 }}>Total</span>
          <span style={{ fontWeight: 800, color: "var(--accent-primary)" }}>
            {formatLKR(payload.reduce((s, p) => s + (p.value || 0), 0))}
          </span>
        </div>
      )}
    </div>
  );
};

export default function DashboardPage() {
  const [rate, setRate] = useState(BASE_RATE);
  const stackedData = buildStackedData(rate);
  const sensitivityData = buildSensitivityData();
  const emiLineData = buildEMILineData();

  // KPI cards – Rs. 12M at selected rate
  const idx12M = 2;
  const principal12M = VEHICLE_CATEGORIES[idx12M] * LTV_RATIO;
  const emi12M = calcEMI(principal12M, rate, DEFAULT_TENURE);
  const totalInterest12M = calcTotalInterest(emi12M, DEFAULT_TENURE, principal12M);
  const npv12M = calcNPV(emi12M, DEFAULT_TENURE, CBSL_BENCHMARK);
  const c12M = getStaticCosts(idx12M);
  const totalCost12M = emi12M + c12M.fuel + c12M.insurance + c12M.maintenance + c12M.modification + c12M.other;

  const progress = ((rate - 9) / (15 - 9)) * 100;

  return (
    <>
      <Navbar />
      <main style={{ paddingTop: 80, padding: "80px 24px 60px", maxWidth: 1280, margin: "0 auto" }}>
        
        {/* ── Header ── */}
        <div style={{ marginBottom: 36 }}>
          <div className="section-label">Analysis Dashboard</div>
          <h1 style={{ fontSize: 28, fontWeight: 800, fontFamily: "'Space Grotesk', sans-serif", marginBottom: 8 }}>
            Vehicle Financing Analysis
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
            60% LTV · 60-month tenure · Rates 11–14% p.a. · Based on CBSL directives
          </p>
        </div>

        {/* ── Rate Selector ── */}
        <div className="card" style={{ padding: "20px 28px", marginBottom: 24, display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Percent size={16} color="var(--accent-secondary)" />
            <span style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>Interest Rate</span>
          </div>
          <div style={{ flex: 1, minWidth: 200 }}>
            <input
              type="range" min={9} max={15} step={0.5}
              value={rate}
              onChange={e => setRate(Number(e.target.value))}
              className="slider"
              style={{ "--progress": `${progress}%` } as React.CSSProperties}
            />
          </div>
          <div style={{
            fontSize: 24, fontWeight: 800, color: "var(--text-primary)",
            fontFamily: "'Space Grotesk', sans-serif", minWidth: 70, textAlign: "right",
          }}>
            {rate}%
          </div>
          <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)" }}>p.a.</span>
        </div>

        {/* ── KPI Cards (based on Rs. 12M vehicle) ── */}
        <div className="grid-4" style={{ marginBottom: 28 }}>
          {[
            { label: "EMI (Rs. 12M)", value: formatLKR(emi12M), icon: DollarSign, badge: "Monthly", bg: "var(--pastel-lavender)", color: "#4338ca" },
            { label: "Total Interest", value: formatLKR(totalInterest12M, true), icon: TrendingUp, badge: "60 months", bg: "var(--pastel-pink)", color: "#be123c" },
            { label: "Total Ownership Cost", value: formatLKR(totalCost12M), icon: BarChart3, badge: "Per month", bg: "var(--pastel-blue)", color: "#0369a1" },
            { label: "NPV of Payments", value: formatLKR(npv12M, true), icon: Percent, badge: `@${CBSL_BENCHMARK}%`, bg: "var(--pastel-mint)", color: "#047857" },
          ].map(({ label, value, icon: Icon, badge, bg, color }) => (
            <div key={label} className="card" style={{ padding: "22px 24px", background: bg }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 14,
                  background: "rgba(255,255,255,0.6)", display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <Icon size={20} color={color} />
                </div>
                <span className="badge" style={{ background: "rgba(255,255,255,0.6)", color }}>{badge}</span>
              </div>
              <div style={{ fontSize: 24, fontWeight: 800, marginTop: 16, color: "var(--text-primary)", fontFamily: "'Space Grotesk', sans-serif" }}>
                {value}
              </div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "rgba(15,23,42,0.7)", marginTop: 4 }}>{label}</div>
            </div>
          ))}
        </div>

        {/* ── Charts Row 1 ── */}
        <div className="grid-2" style={{ marginBottom: 24 }}>
          {/* Stacked bar – cost components */}
          <div className="card" style={{ padding: "24px" }}>
            <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 4, color: "var(--text-primary)" }}>Monthly Cost Components</div>
            <div style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 20 }}>
              Stacked by ownership cost category · Rate: {rate}% p.a.
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stackedData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
                <XAxis dataKey="category" tick={{ fill: "var(--text-secondary)", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} dy={10} />
                <YAxis tickFormatter={v => `${Math.round(v/1000)}K`} tick={{ fill: "var(--text-secondary)", fontSize: 11, fontWeight: 500 }} axisLine={false} tickLine={false} dx={-10} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,0.02)' }} />
                <Legend wrapperStyle={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 500, paddingTop: 10 }} />
                {(Object.keys(STACK_COLORS) as (keyof typeof STACK_COLORS)[]).map(k => (
                  <Bar key={k} dataKey={k} stackId="a" fill={STACK_COLORS[k]} name={k.charAt(0).toUpperCase() + k.slice(1)} radius={[k === 'other' ? 4 : 0, k === 'other' ? 4 : 0, k === 'emi' ? 4 : 0, k === 'emi' ? 4 : 0]} />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* EMI line chart */}
          <div className="card" style={{ padding: "24px" }}>
            <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 4, color: "var(--text-primary)" }}>EMI vs Interest Rate</div>
            <div style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 20 }}>
              Sensitivity: how EMI changes across rate scenarios
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={emiLineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
                <XAxis dataKey="rate" tick={{ fill: "var(--text-secondary)", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} dy={10} />
                <YAxis tickFormatter={v => `${Math.round(v/1000)}K`} tick={{ fill: "var(--text-secondary)", fontSize: 11, fontWeight: 500 }} axisLine={false} tickLine={false} dx={-10} />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(0,0,0,0.1)', strokeWidth: 1, strokeDasharray: '3 3' }} />
                <Legend wrapperStyle={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 500, paddingTop: 10 }} />
                {VEHICLE_LABELS.map((lbl, i) => (
                  <Line key={lbl} type="monotone" dataKey={lbl} stroke={COLORS[i]} strokeWidth={3}
                    dot={{ fill: COLORS[i], stroke: "#fff", strokeWidth: 2, r: 4 }} activeDot={{ r: 6, stroke: "#fff", strokeWidth: 2 }} />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ── Sensitivity Heatmap Table ── */}
        <div className="card" style={{ padding: "24px", marginBottom: 24 }}>
          <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 4, color: "var(--text-primary)" }}>Total Monthly Ownership Cost – Sensitivity Heatmap</div>
          <div style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 20 }}>
            Interest rate ±2% · All amounts in Rs. · Includes EMI + all ownership cost components
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Rate (p.a.)</th>
                  {VEHICLE_LABELS.map(l => <th key={l}>{l}</th>)}
                </tr>
              </thead>
              <tbody>
                {sensitivityData.map(row => (
                  <tr key={String(row.rate)}>
                    <td>
                      <span style={{
                        fontWeight: 700,
                        color: row.rate === `${BASE_RATE}%` ? "var(--text-primary)" : "var(--text-secondary)",
                      }}>
                        {String(row.rate)}
                        {row.rate === `${BASE_RATE}%` && <span className="badge badge-purple" style={{ marginLeft: 8, fontSize: 9 }}>base</span>}
                      </span>
                    </td>
                    {VEHICLE_LABELS.map(lbl => {
                      const val = row[lbl] as number;
                      const maxVal = 300_000;
                      const intensity = Math.min(val / maxVal, 1);
                      return (
                        <td key={lbl} style={{
                          background: `rgba(79, 70, 229, ${intensity * 0.15})`,
                          fontWeight: 600, fontSize: 13,
                          color: "var(--text-primary)",
                        }}>
                          {formatLKR(val, true)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Charts Row 2 ── */}
        <div className="grid-2">
          {/* Area chart – total cost trend */}
          <div className="card" style={{ padding: "24px" }}>
            <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 4, color: "var(--text-primary)" }}>Total Cost by Price Category</div>
            <div style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 20 }}>
              Total monthly commitment at {rate}% p.a. interest rate
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={stackedData}>
                <defs>
                  <linearGradient id="totalGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" vertical={false} />
                <XAxis dataKey="category" tick={{ fill: "var(--text-secondary)", fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} dy={10} />
                <YAxis tickFormatter={v => `${Math.round(v/1000)}K`} tick={{ fill: "var(--text-secondary)", fontSize: 11, fontWeight: 500 }} axisLine={false} tickLine={false} dx={-10} />
                <Tooltip content={<CustomTooltip />} cursor={{ stroke: 'rgba(0,0,0,0.1)' }} />
                <Area type="monotone" dataKey="total" stroke="#4f46e5" fill="url(#totalGrad)"
                  strokeWidth={3} name="Total Monthly Cost" activeDot={{ r: 6, stroke: "#fff", strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Pie – Rs. 12M breakdown */}
          <div className="card" style={{ padding: "24px" }}>
            <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 4, color: "var(--text-primary)" }}>Cost Breakdown – Rs. 12M Vehicle</div>
            <div style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 20 }}>
              Proportion of each cost component at {rate}% p.a.
            </div>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={[
                    { name: "EMI", value: Math.round(emi12M) },
                    { name: "Fuel", value: Math.round(c12M.fuel) },
                    { name: "Insurance", value: Math.round(c12M.insurance) },
                    { name: "Maintenance", value: Math.round(c12M.maintenance) },
                    { name: "Modification", value: c12M.modification },
                    { name: "Other", value: c12M.other },
                  ]}
                  cx="50%" cy="50%" innerRadius={60} outerRadius={100}
                  paddingAngle={3} dataKey="value" stroke="none"
                >
                  {Object.values(STACK_COLORS).map((color, i) => (
                    <Cell key={i} fill={color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 500 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </main>
    </>
  );
}
