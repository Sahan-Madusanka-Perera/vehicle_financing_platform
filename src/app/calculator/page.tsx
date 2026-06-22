"use client";
import { useState, useMemo } from "react";
import Navbar from "@/components/Navbar";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Legend,
} from "recharts";
import {
  calcEMI, buildAmortizationSchedule, formatLKR,
  VEHICLE_CATEGORIES, VEHICLE_LABELS, LTV_RATIO,
  calcTotalInterest, calcNPV, CBSL_BENCHMARK,
  FUEL_PRICES, FuelType,
  calcFuelCost, calcInsuranceCost, calcMaintenanceCost,
  DEFAULT_COST_PARAMS, CostParams,
} from "@/lib/data";
import { Calculator, ChevronDown, ChevronUp, Info, Fuel, Shield, Wrench, Car, RotateCcw } from "lucide-react";

const COST_COLORS = {
  emi:          "#4f46e5",
  fuel:         "#0ea5e9",
  insurance:    "#10b981",
  maintenance:  "#f59e0b",
  modification: "#f97316",
  other:        "#ef4444",
};

const PRESET_PRICES = [4_000_000, 8_000_000, 12_000_000, 16_000_000, 20_000_000];

// ─── Slider row helper ────────────────────────────────────────────────────────
function SliderRow({
  label, value, min, max, step, unit, format, onChange, hint,
}: {
  label: string; value: number; min: number; max: number; step: number;
  unit?: string; format?: (v: number) => string; onChange: (v: number) => void; hint?: string;
}) {
  const progress = ((value - min) / (max - min)) * 100;
  const display  = format ? format(value) : `${value}${unit ?? ""}`;
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)" }}>{label}</span>
        <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-primary)" }}>{display}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value}
        onChange={e => onChange(Number(e.target.value))}
        className="slider" style={{ "--progress": `${progress}%` } as React.CSSProperties} />
      {hint && <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4, fontWeight: 500 }}>{hint}</div>}
    </div>
  );
}

export default function CalculatorPage() {
  // ── Loan params ──────────────────────────────────────────────────────────────
  const [vehiclePrice, setVehiclePrice] = useState(12_000_000);
  const [annualRate,   setAnnualRate]   = useState(12.5);
  const [tenure,       setTenure]       = useState(60);

  // ── Find nearest category for default params ─────────────────────────────────
  const nearestCat = useMemo(() => {
    const d = VEHICLE_CATEGORIES.map(c => Math.abs(c - vehiclePrice));
    return d.indexOf(Math.min(...d));
  }, [vehiclePrice]);

  // ── Cost params state (initialised from formula defaults) ────────────────────
  const [params, setParams] = useState<CostParams>(() => ({ ...DEFAULT_COST_PARAMS[2] }));

  // Sync defaults when price category changes
  const syncDefaults = (price: number) => {
    const d = VEHICLE_CATEGORIES.map(c => Math.abs(c - price));
    const idx = d.indexOf(Math.min(...d));
    setParams({ ...DEFAULT_COST_PARAMS[idx] });
  };

  const [showAmort,    setShowAmort]    = useState(false);
  const [activeTab,    setActiveTab]    = useState<"params" | "loan">("loan");

  // ── Computed values ───────────────────────────────────────────────────────────
  const principal   = vehiclePrice * LTV_RATIO;
  const downPayment = vehiclePrice * (1 - LTV_RATIO);
  const emi         = calcEMI(principal, annualRate, tenure);
  const totalInterest  = calcTotalInterest(emi, tenure, principal);
  const totalRepayment = emi * tenure;
  const npv         = calcNPV(emi, tenure, CBSL_BENCHMARK);

  // Formula-derived costs
  const fuelCost        = calcFuelCost(params.monthlyMileage, params.fuelEfficiency, params.fuelType);
  const insuranceCost   = calcInsuranceCost(vehiclePrice, params.annualInsuranceRate);
  const maintenanceCost = calcMaintenanceCost(params.maintenanceBase, params.monthlyMileage, params.maintenancePerKm);

  const totalOwnership = emi + fuelCost + insuranceCost + maintenanceCost + params.modificationMonthly + params.otherCosts;

  const pieData = [
    { name: "EMI",          value: Math.round(emi),               color: COST_COLORS.emi },
    { name: "Fuel",         value: Math.round(fuelCost),          color: COST_COLORS.fuel },
    { name: "Insurance",    value: Math.round(insuranceCost),     color: COST_COLORS.insurance },
    { name: "Maintenance",  value: Math.round(maintenanceCost),   color: COST_COLORS.maintenance },
    { name: "Modification", value: params.modificationMonthly,    color: COST_COLORS.modification },
    { name: "Other",        value: params.otherCosts,             color: COST_COLORS.other },
  ];

  const amortSchedule = useMemo(() =>
    buildAmortizationSchedule(principal, annualRate, tenure),
    [principal, annualRate, tenure]
  );

  const rateCompData = [10, 11, 12, 12.5, 13, 14].map(r => ({
    rate: `${r}%`,
    emi: Math.round(calcEMI(principal, r, tenure)),
    totalInterest: Math.round(calcTotalInterest(calcEMI(principal, r, tenure), tenure, principal)),
  }));

  const priceProgress  = ((vehiclePrice - 1_000_000) / (30_000_000 - 1_000_000)) * 100;

  const update = (key: keyof CostParams) => (v: number | string) =>
    setParams(p => ({ ...p, [key]: v }));

  return (
    <>
      <Navbar />
      <main style={{ paddingTop: 80, padding: "80px 24px 60px", maxWidth: 1280, margin: "0 auto" }}>

        {/* ── Header ── */}
        <div style={{ marginBottom: 36 }}>
          <div className="section-label">Interactive Tool</div>
          <h1 style={{ fontSize: 28, fontWeight: 800, fontFamily: "'Space Grotesk', sans-serif", marginBottom: 8, display: "flex", alignItems: "center", gap: 12 }}>
            <Calculator size={28} color="var(--accent-primary)" /> EMI &amp; Ownership Cost Calculator
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
            Equation (1) EMI formula + Equation (2) formula-driven total cost model (fuel, insurance, maintenance).
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "380px 1fr", gap: 28, alignItems: "start" }}>

          {/* ── LEFT PANEL ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

            {/* Tab switcher */}
            <div style={{ display: "flex", background: "#f8fafc", borderRadius: 14, padding: 6, gap: 6, border: "1px solid var(--bg-border)" }}>
              {(["loan", "params"] as const).map(t => (
                <button key={t} onClick={() => setActiveTab(t)} style={{
                  flex: 1, padding: "10px", borderRadius: 10, fontSize: 13, fontWeight: 700,
                  border: "none", cursor: "pointer", transition: "all 0.2s",
                  background: activeTab === t ? "var(--bg-surface)" : "transparent",
                  color: activeTab === t ? "var(--text-primary)" : "var(--text-secondary)",
                  boxShadow: activeTab === t ? "0 2px 8px rgba(0,0,0,0.05)" : "none",
                }}>
                  {t === "loan" ? "🏦 Loan Setup" : "⚙️ Cost Parameters"}
                </button>
              ))}
            </div>

            {activeTab === "loan" && (
              <>
                {/* Vehicle Price */}
                <div className="card" style={{ padding: "24px" }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: "var(--text-secondary)", letterSpacing: "0.1em", marginBottom: 14 }}>VEHICLE PRICE</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6, marginBottom: 16 }}>
                    {PRESET_PRICES.map((p, i) => (
                      <button key={p} onClick={() => { setVehiclePrice(p); syncDefaults(p); }}
                        style={{
                          padding: "8px 2px", borderRadius: 8, border: "1px solid",
                          borderColor: vehiclePrice === p ? "var(--accent-primary)" : "var(--bg-border)",
                          background: vehiclePrice === p ? "var(--accent-primary)" : "transparent",
                          color: vehiclePrice === p ? "#ffffff" : "var(--text-secondary)",
                          fontSize: 11, fontWeight: 700, cursor: "pointer",
                          transition: "all 0.2s",
                        }}>
                        {VEHICLE_LABELS[i]}
                      </button>
                    ))}
                  </div>
                  <input type="range" min={1_000_000} max={30_000_000} step={500_000}
                    value={vehiclePrice}
                    onChange={e => { setVehiclePrice(Number(e.target.value)); syncDefaults(Number(e.target.value)); }}
                    className="slider" style={{ "--progress": `${priceProgress}%` } as React.CSSProperties} />
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--text-muted)", marginTop: 6, fontWeight: 600 }}>
                    <span>Rs. 1M</span>
                    <span style={{ fontWeight: 800, color: "var(--text-primary)" }}>{formatLKR(vehiclePrice, true)}</span>
                    <span>Rs. 30M</span>
                  </div>
                </div>

                {/* Loan params */}
                <div className="card" style={{ padding: "24px" }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: "var(--text-secondary)", letterSpacing: "0.1em", marginBottom: 16 }}>LOAN PARAMETERS</div>
                  <div style={{
                    display: "flex", gap: 8, padding: "12px 14px", borderRadius: 12, marginBottom: 20,
                    background: "var(--pastel-yellow)", color: "#b45309", fontSize: 13, fontWeight: 600,
                  }}>
                    <Info size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                    CBSL 60% LTV cap · Down payment: <strong style={{ marginLeft: 4 }}>{formatLKR(downPayment, true)}</strong>
                  </div>
                  <SliderRow label="Annual Interest Rate" value={annualRate} min={8} max={20} step={0.5}
                    unit="% p.a." onChange={setAnnualRate} hint="Market range: 11–14% p.a. (2025–2026)" />
                  <SliderRow label="Loan Tenure" value={tenure} min={12} max={84} step={6}
                    format={v => `${v} months`} onChange={setTenure} hint="Standard vehicle loan: 60 months" />
                </div>

                {/* Summary */}
                <div className="card" style={{ padding: "24px" }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: "var(--text-secondary)", letterSpacing: "0.1em", marginBottom: 16 }}>LOAN SUMMARY</div>
                  {[
                    ["Loan Amount (60%)", formatLKR(principal)],
                    ["Monthly EMI", formatLKR(emi)],
                    ["Total Interest", formatLKR(totalInterest)],
                    ["Total Repayment", formatLKR(totalRepayment)],
                    [`NPV @${CBSL_BENCHMARK}%`, formatLKR(npv, true)],
                  ].map(([k, v]) => (
                    <div key={k} style={{
                      display: "flex", justifyContent: "space-between",
                      padding: "10px 0", borderBottom: "1px solid #f1f5f9", fontSize: 13, fontWeight: 500,
                    }}>
                      <span style={{ color: "var(--text-secondary)" }}>{k}</span>
                      <span style={{ fontWeight: 700, color: "var(--text-primary)" }}>{v}</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {activeTab === "params" && (
              <>
                {/* Fuel params */}
                <div className="card" style={{ padding: "24px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                    <Fuel size={18} color={COST_COLORS.fuel} />
                    <span style={{ fontSize: 12, fontWeight: 800, color: "var(--text-secondary)", letterSpacing: "0.1em" }}>FUEL</span>
                    <div style={{
                      marginLeft: "auto", fontSize: 11, padding: "4px 10px", borderRadius: 8,
                      background: "var(--pastel-blue)", color: "#0369a1", fontWeight: 700,
                    }}>
                      (km ÷ eff) × price
                    </div>
                  </div>

                  {/* Fuel type selector */}
                  <div style={{ marginBottom: 20 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 8 }}>Fuel Type (CPC 2025–2026)</div>
                    <div style={{ display: "flex", gap: 8 }}>
                      {(Object.entries(FUEL_PRICES) as [FuelType, number][]).map(([type, price]) => (
                        <button key={type} onClick={() => update("fuelType")(type)} style={{
                          flex: 1, padding: "8px 6px", borderRadius: 10, fontSize: 12, fontWeight: 700,
                          border: "1px solid",
                          borderColor: params.fuelType === type ? "#0ea5e9" : "var(--bg-border)",
                          background: params.fuelType === type ? "var(--pastel-blue)" : "#f8fafc",
                          color: params.fuelType === type ? "#0369a1" : "var(--text-secondary)", cursor: "pointer",
                          transition: "all 0.2s",
                        }}>
                          {type === "petrol92" ? "92 Oct" : type === "petrol95" ? "95 Oct" : "Diesel"}
                          <div style={{ fontSize: 10, marginTop: 4, fontWeight: 600 }}>Rs. {price}/L</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <SliderRow label="Monthly Mileage" value={params.monthlyMileage} min={500} max={5000} step={100}
                    format={v => `${v} km/mo`} onChange={v => update("monthlyMileage")(v)}
                    hint="Average commuter: 1,500–2,000 km/month" />
                  <SliderRow label="Fuel Efficiency" value={params.fuelEfficiency} min={4} max={25} step={0.5}
                    format={v => `${v} km/L`} onChange={v => update("fuelEfficiency")(v)}
                    hint="Compact: 13–15 km/L · SUV: 7–10 km/L" />

                  <div style={{
                    padding: "10px 14px", borderRadius: 10, marginTop: 16,
                    background: "#f8fafc", border: "1px solid var(--bg-border)",
                    fontSize: 12, display: "flex", justifyContent: "space-between", fontWeight: 500,
                  }}>
                    <span style={{ color: "var(--text-secondary)" }}>
                      {params.monthlyMileage} km ÷ {params.fuelEfficiency} km/L × Rs. {FUEL_PRICES[params.fuelType]}
                    </span>
                    <span style={{ fontWeight: 800, color: "#0ea5e9" }}>{formatLKR(fuelCost)}</span>
                  </div>
                </div>

                {/* Insurance params */}
                <div className="card" style={{ padding: "24px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                    <Shield size={18} color={COST_COLORS.insurance} />
                    <span style={{ fontSize: 12, fontWeight: 800, color: "var(--text-secondary)", letterSpacing: "0.1em" }}>INSURANCE</span>
                    <div style={{
                      marginLeft: "auto", fontSize: 11, padding: "4px 10px", borderRadius: 8,
                      background: "var(--pastel-mint)", color: "#047857", fontWeight: 700,
                    }}>
                      Value × Rate ÷ 12
                    </div>
                  </div>

                  <SliderRow label="Annual Premium Rate" value={params.annualInsuranceRate} min={1} max={5} step={0.1}
                    format={v => `${v.toFixed(1)}% p.a.`} onChange={v => update("annualInsuranceRate")(v)}
                    hint="IRCSL comprehensive: 1.6–2.5% of vehicle value p.a." />

                  <div style={{
                    padding: "10px 14px", borderRadius: 10, marginTop: 16,
                    background: "#f8fafc", border: "1px solid var(--bg-border)",
                    fontSize: 12, display: "flex", justifyContent: "space-between", fontWeight: 500,
                  }}>
                    <span style={{ color: "var(--text-secondary)" }}>
                      {formatLKR(vehiclePrice, true)} × {params.annualInsuranceRate.toFixed(1)}% ÷ 12
                    </span>
                    <span style={{ fontWeight: 800, color: "#10b981" }}>{formatLKR(insuranceCost)}</span>
                  </div>
                </div>

                {/* Maintenance params */}
                <div className="card" style={{ padding: "24px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                    <Wrench size={18} color={COST_COLORS.maintenance} />
                    <span style={{ fontSize: 12, fontWeight: 800, color: "var(--text-secondary)", letterSpacing: "0.1em" }}>MAINTENANCE</span>
                    <div style={{
                      marginLeft: "auto", fontSize: 11, padding: "4px 10px", borderRadius: 8,
                      background: "var(--pastel-yellow)", color: "#b45309", fontWeight: 700,
                    }}>
                      Base + km × rate
                    </div>
                  </div>

                  <SliderRow label="Base Service Cost" value={params.maintenanceBase} min={1000} max={20000} step={500}
                    format={v => formatLKR(v, true)} onChange={v => update("maintenanceBase")(v)}
                    hint="Scheduled servicing, oil changes, filters" />
                  <SliderRow label="Per-km Wear Rate" value={params.maintenancePerKm} min={0.5} max={5} step={0.25}
                    format={v => `Rs. ${v}/km`} onChange={v => update("maintenancePerKm")(v)}
                    hint="Tyres, brakes, consumables" />

                  <div style={{
                    padding: "10px 14px", borderRadius: 10, marginTop: 16,
                    background: "#f8fafc", border: "1px solid var(--bg-border)",
                    fontSize: 12, display: "flex", justifyContent: "space-between", fontWeight: 500,
                  }}>
                    <span style={{ color: "var(--text-secondary)" }}>
                      Rs. {params.maintenanceBase.toLocaleString()} + {params.monthlyMileage}km × Rs. {params.maintenancePerKm}
                    </span>
                    <span style={{ fontWeight: 800, color: "#f59e0b" }}>{formatLKR(maintenanceCost)}</span>
                  </div>
                </div>

                {/* Modification + Other */}
                <div className="card" style={{ padding: "24px" }}>
                  <div style={{ fontSize: 12, fontWeight: 800, color: "var(--text-secondary)", letterSpacing: "0.1em", marginBottom: 16 }}>OTHER COSTS</div>
                  <SliderRow label="Modification (monthly)" value={params.modificationMonthly} min={0} max={20000} step={500}
                    format={v => formatLKR(v, true)} onChange={v => update("modificationMonthly")(v)}
                    hint="After-market additions amortised monthly" />
                  <SliderRow label="Parking / Tolls / Other" value={params.otherCosts} min={0} max={20000} step={500}
                    format={v => formatLKR(v, true)} onChange={v => update("otherCosts")(v)}
                    hint="Parking, tolls, registration renewals" />
                </div>

                {/* Reset button */}
                <button onClick={() => setParams({ ...DEFAULT_COST_PARAMS[nearestCat] })}
                  className="btn-ghost"
                  style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, width: "100%", padding: "12px", background: "#ffffff" }}>
                  <RotateCcw size={16} /> Reset to Research Estimates
                </button>
              </>
            )}
          </div>

          {/* ── RIGHT PANEL ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>

            {/* Big EMI + total */}
            <div className="card" style={{
              padding: "40px",
              background: "var(--pastel-lavender)",
              textAlign: "center",
            }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#4338ca", marginBottom: 8 }}>Monthly EMI</div>
              <div style={{ fontSize: 56, fontWeight: 900, fontFamily: "'Space Grotesk', sans-serif", color: "var(--text-primary)" }}>
                {formatLKR(emi)}
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text-secondary)", marginTop: 12 }}>
                Total monthly ownership cost:{" "}
                <strong style={{ color: "var(--text-primary)" }}>{formatLKR(totalOwnership)}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "center", gap: 32, marginTop: 24, flexWrap: "wrap" }}>
                {[
                  { label: "Down Payment", value: formatLKR(downPayment, true), color: "#0369a1" },
                  { label: "Total Interest", value: formatLKR(totalInterest, true), color: "#be123c" },
                  { label: `NPV @${CBSL_BENCHMARK}%`, value: formatLKR(npv, true), color: "#047857" },
                ].map(({ label, value, color }) => (
                  <div key={label} style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 18, fontWeight: 800, color }}>{value}</div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", marginTop: 4 }}>{label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cost breakdown row */}
            <div className="grid-2" style={{ gap: 24 }}>
              {/* Pie */}
              <div className="card" style={{ padding: "24px" }}>
                <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 16, color: "var(--text-primary)" }}>Monthly Cost Breakdown</div>
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90}
                      paddingAngle={3} dataKey="value" stroke="none">
                      {pieData.map((d, i) => <Cell key={i} fill={d.color} />)}
                    </Pie>
                    <Tooltip formatter={(v: number) => formatLKR(v)} contentStyle={{
                      background: "#ffffff", border: "1px solid var(--bg-border)", borderRadius: 12, fontSize: 12, fontWeight: 600, color: "var(--text-primary)", boxShadow: "0 4px 16px rgba(0,0,0,0.06)"
                    }} />
                    <Legend wrapperStyle={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 500 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Cost bars */}
              <div className="card" style={{ padding: "24px" }}>
                <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 4, color: "var(--text-primary)" }}>Itemised Costs</div>
                <div style={{ fontSize: 12, fontWeight: 500, color: "var(--text-secondary)", marginBottom: 16 }}>Formula-computed values</div>
                {pieData.map(({ name, value, color }) => (
                  <div key={name} style={{ marginBottom: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ width: 8, height: 8, borderRadius: "50%", background: color, display: "inline-block" }} />
                        {name}
                      </span>
                      <span style={{ fontSize: 12, fontWeight: 800, color: "var(--text-primary)" }}>
                        {formatLKR(value)} <span style={{ color: "var(--text-muted)", fontWeight: 500 }}>({((value / totalOwnership) * 100).toFixed(0)}%)</span>
                      </span>
                    </div>
                    <div style={{ height: 6, borderRadius: 3, background: "#f1f5f9" }}>
                      <div style={{
                        width: `${(value / totalOwnership) * 100}%`,
                        height: "100%", borderRadius: 3, background: color, transition: "width 0.4s ease",
                      }} />
                    </div>
                  </div>
                ))}
                <div style={{
                  marginTop: 16, paddingTop: 12, borderTop: "1px solid var(--bg-border)",
                  display: "flex", justifyContent: "space-between", fontSize: 14,
                }}>
                  <span style={{ fontWeight: 800, color: "var(--text-secondary)" }}>Total</span>
                  <span style={{ fontWeight: 900, color: "var(--text-primary)" }}>{formatLKR(totalOwnership)}</span>
                </div>
              </div>
            </div>

            {/* Formula breakdown card */}
            <div className="card" style={{ padding: "24px" }}>
              <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 6, color: "var(--text-primary)" }}>📐 Formula Derivation</div>
              <div style={{ fontSize: 13, fontWeight: 500, color: "var(--text-secondary)", marginBottom: 20 }}>
                Equations (1) &amp; (2) from research proposal — live values
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
                {[
                  {
                    icon: Car, label: "EMI (Eq. 1)", color: "#4338ca", bg: "var(--pastel-lavender)",
                    formula: `P·r·(1+r)ⁿ / [(1+r)ⁿ−1]`,
                    calc: `${formatLKR(principal, true)} @ ${annualRate}%, ${tenure}mo`,
                    result: formatLKR(emi),
                  },
                  {
                    icon: Fuel, label: "Fuel Cost", color: "#0369a1", bg: "var(--pastel-blue)",
                    formula: "(km/mo ÷ km/L) × Rs./L",
                    calc: `${params.monthlyMileage} ÷ ${params.fuelEfficiency} × ${FUEL_PRICES[params.fuelType]}`,
                    result: formatLKR(fuelCost),
                  },
                  {
                    icon: Shield, label: "Insurance", color: "#047857", bg: "var(--pastel-mint)",
                    formula: "Value × Rate% ÷ 12",
                    calc: `${formatLKR(vehiclePrice, true)} × ${params.annualInsuranceRate.toFixed(1)}% ÷ 12`,
                    result: formatLKR(insuranceCost),
                  },
                ].map(({ icon: Icon, label, color, bg, formula, calc, result }) => (
                  <div key={label} style={{
                    padding: "16px", borderRadius: 16,
                    background: bg, border: "none",
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
                      <div style={{ background: "rgba(255,255,255,0.6)", padding: 6, borderRadius: 8 }}>
                        <Icon size={16} color={color} />
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 800, color }}>{label}</span>
                    </div>
                    <div style={{ fontSize: 11, color: "rgba(15,23,42,0.6)", fontFamily: "monospace", marginBottom: 8, lineHeight: 1.5, fontWeight: 600 }}>{formula}</div>
                    <div style={{ fontSize: 10, color: "rgba(15,23,42,0.5)", marginBottom: 12, lineHeight: 1.5, fontWeight: 600 }}>{calc}</div>
                    <div style={{ fontSize: 16, fontWeight: 900, color }}>{result}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Rate comparison */}
            <div className="card" style={{ padding: "24px" }}>
              <div style={{ fontWeight: 800, fontSize: 16, marginBottom: 4, color: "var(--text-primary)" }}>EMI Comparison Across Rates</div>
              <div style={{ fontSize: 13, fontWeight: 500, color: "var(--text-secondary)", marginBottom: 20 }}>
                Loan: {formatLKR(principal, true)} · {tenure}-month tenure (sensitivity analysis)
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={rateCompData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" horizontal={false} />
                  <XAxis type="number" tickFormatter={v => `${Math.round(v / 1000)}K`} tick={{ fill: "var(--text-secondary)", fontSize: 11, fontWeight: 500 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="rate" tick={{ fill: "var(--text-secondary)", fontSize: 12, fontWeight: 600 }} width={45} axisLine={false} tickLine={false} />
                  <Tooltip formatter={(v: number) => formatLKR(v)} contentStyle={{ background: "#ffffff", border: "1px solid var(--bg-border)", borderRadius: 12, fontSize: 12, fontWeight: 600, color: "var(--text-primary)", boxShadow: "0 4px 16px rgba(0,0,0,0.06)" }} />
                  <Legend wrapperStyle={{ fontSize: 12, color: "var(--text-secondary)", fontWeight: 500, paddingTop: 10 }} />
                  <Bar dataKey="emi" fill="#4f46e5" name="EMI" radius={[0, 4, 4, 0]} />
                  <Bar dataKey="totalInterest" fill="#f43f5e" name="Total Interest" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Amortization toggle */}
            <div className="card" style={{ padding: "24px" }}>
              <button onClick={() => setShowAmort(!showAmort)} style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                width: "100%", background: "none", border: "none", color: "var(--text-primary)",
                cursor: "pointer", fontSize: 16, fontWeight: 800,
              }}>
                <span>Amortisation Schedule</span>
                {showAmort ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
              </button>
              {showAmort && (
                <div className="table-wrap" style={{ marginTop: 20 }}>
                  <table>
                    <thead>
                      <tr>
                        <th>Month</th><th>Opening</th><th>EMI</th>
                        <th>Interest</th><th>Principal</th><th>Closing</th>
                      </tr>
                    </thead>
                    <tbody>
                      {amortSchedule.slice(0, 24).map(r => (
                        <tr key={r.month}>
                          <td style={{ fontWeight: 700, color: "var(--accent-primary)" }}>{r.month}</td>
                          <td>{formatLKR(r.openingBalance, true)}</td>
                          <td style={{ fontWeight: 600 }}>{formatLKR(r.emiAmount, true)}</td>
                          <td style={{ color: "#e11d48", fontWeight: 500 }}>{formatLKR(r.interest, true)}</td>
                          <td style={{ color: "#059669", fontWeight: 500 }}>{formatLKR(r.principal, true)}</td>
                          <td style={{ fontWeight: 600 }}>{formatLKR(r.closingBalance, true)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {amortSchedule.length > 24 && (
                    <div style={{ padding: "12px 16px", fontSize: 12, fontWeight: 600, color: "var(--text-muted)", textAlign: "center", background: "#f8fafc" }}>
                      Showing 24 of {amortSchedule.length} months
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
