// ─────────────────────────────────────────────────────────────────────────────
// Vehicle Financing Analysis – Core Data
// OR Case Study 4 | University of Sri Jayewardenepura
// ─────────────────────────────────────────────────────────────────────────────

export const VEHICLE_CATEGORIES = [4_000_000, 8_000_000, 12_000_000, 16_000_000, 20_000_000];
export const VEHICLE_LABELS = ["Rs. 4M", "Rs. 8M", "Rs. 12M", "Rs. 16M", "Rs. 20M"];
export const LTV_RATIO = 0.6; // CBSL mandated 60%
export const DEFAULT_TENURE = 60; // months

export interface Bank {
  id: string;
  name: string;
  shortName: string;
  type: "Loan" | "Leasing" | "Both";
  rateMin: number; // % p.a.
  rateMax: number; // % p.a.
  maxTenure: number; // months
  color: string;
}

export const BANKS: Bank[] = [
  { id: "boc",  name: "Bank of Ceylon",        shortName: "BOC",        type: "Loan",    rateMin: 12.0, rateMax: 13.0, maxTenure: 60, color: "#6366f1" },
  { id: "com",  name: "Commercial Bank",        shortName: "Com. Bank",  type: "Leasing", rateMin: 12.5, rateMax: 13.5, maxTenure: 84, color: "#8b5cf6" },
  { id: "hnb",  name: "Hatton National Bank",   shortName: "HNB",        type: "Leasing", rateMin: 11.5, rateMax: 12.5, maxTenure: 84, color: "#a78bfa" },
  { id: "pan",  name: "Pan Asia Banking Corp",  shortName: "Pan Asia",   type: "Leasing", rateMin: 12.0, rateMax: 12.5, maxTenure: 60, color: "#c4b5fd" },
  { id: "sey",  name: "Seylan Bank",            shortName: "Seylan",     type: "Loan",    rateMin: 13.0, rateMax: 14.0, maxTenure: 84, color: "#7c3aed" },
  { id: "ndb",  name: "National Dev. Bank",     shortName: "NDB",        type: "Loan",    rateMin: 12.5, rateMax: 13.5, maxTenure: 60, color: "#4f46e5" },
  { id: "peo",  name: "People's Bank",          shortName: "People's",   type: "Loan",    rateMin: 12.0, rateMax: 13.0, maxTenure: 60, color: "#4338ca" },
  { id: "dfc",  name: "DFCC Bank",              shortName: "DFCC",       type: "Both",    rateMin: 13.0, rateMax: 14.0, maxTenure: 84, color: "#3730a3" },
];

// Monthly ownership cost estimates per vehicle price category (Rs.)
export interface OwnershipCosts {
  fuel: number;
  insurance: number;
  maintenance: number;
  modification: number;
  other: number;
}

export const MONTHLY_COSTS: OwnershipCosts[] = [
  { fuel: 12_000, insurance:  8_500, maintenance:  5_000, modification: 2_000, other: 3_000 }, // 4M
  { fuel: 16_000, insurance: 15_000, maintenance:  8_000, modification: 3_500, other: 4_500 }, // 8M
  { fuel: 20_000, insurance: 22_000, maintenance: 12_000, modification: 5_000, other: 6_000 }, // 12M
  { fuel: 24_000, insurance: 30_000, maintenance: 16_000, modification: 7_000, other: 8_000 }, // 16M
  { fuel: 28_000, insurance: 38_000, maintenance: 20_000, modification:10_000, other:10_000 }, // 20M
];

// ─── EMI Formula ─────────────────────────────────────────────────────────────
export function calcEMI(principal: number, annualRate: number, tenureMonths: number): number {
  const r = annualRate / 100 / 12;
  if (r === 0) return principal / tenureMonths;
  return (principal * r * Math.pow(1 + r, tenureMonths)) / (Math.pow(1 + r, tenureMonths) - 1);
}

export function calcTotalInterest(emi: number, tenureMonths: number, principal: number): number {
  return emi * tenureMonths - principal;
}

export function calcNPV(emi: number, tenureMonths: number, discountRate: number): number {
  const r = discountRate / 100 / 12;
  if (r === 0) return emi * tenureMonths;
  return emi * (1 - Math.pow(1 + r, -tenureMonths)) / r;
}

// Amortization schedule
export interface AmortRow {
  month: number;
  openingBalance: number;
  emiAmount: number;
  interest: number;
  principal: number;
  closingBalance: number;
}

export function buildAmortizationSchedule(
  principal: number,
  annualRate: number,
  tenureMonths: number
): AmortRow[] {
  const r = annualRate / 100 / 12;
  const emi = calcEMI(principal, annualRate, tenureMonths);
  const rows: AmortRow[] = [];
  let balance = principal;
  for (let m = 1; m <= tenureMonths; m++) {
    const interest = balance * r;
    const principalPaid = emi - interest;
    const closing = Math.max(0, balance - principalPaid);
    rows.push({
      month: m,
      openingBalance: balance,
      emiAmount: emi,
      interest,
      principal: principalPaid,
      closingBalance: closing,
    });
    balance = closing;
  }
  return rows;
}

export function formatLKR(amount: number, compact = false): string {
  if (compact) {
    if (amount >= 1_000_000) return `Rs. ${(amount / 1_000_000).toFixed(1)}M`;
    if (amount >= 1_000) return `Rs. ${(amount / 1_000).toFixed(0)}K`;
  }
  return new Intl.NumberFormat("en-LK", {
    style: "currency",
    currency: "LKR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount).replace("LKR", "Rs.");
}
