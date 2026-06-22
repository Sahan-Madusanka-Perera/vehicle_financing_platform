// ─────────────────────────────────────────────────────────────────────────────
// Vehicle Financing Analysis – Core Data & Utilities
// OR Case Study 4 | University of Sri Jayewardenepura | Group 04
// ─────────────────────────────────────────────────────────────────────────────

export const VEHICLE_CATEGORIES = [4_000_000, 8_000_000, 12_000_000, 16_000_000, 20_000_000];
export const VEHICLE_LABELS = ["Rs. 4M", "Rs. 8M", "Rs. 12M", "Rs. 16M", "Rs. 20M"];
export const LTV_RATIO = 0.6;       // CBSL mandated 60%
export const DEFAULT_TENURE = 60;   // months
export const CBSL_BENCHMARK = 9.35; // % p.a.

// ─── Fuel prices (CPC / Lanka IOC – 2025–2026) ───────────────────────────────
export const FUEL_PRICES = {
  petrol92:  317,  // Rs. per litre
  petrol95:  355,  // Rs. per litre
  diesel:    280,  // Rs. per litre
} as const;

export type FuelType = keyof typeof FUEL_PRICES;

// ─── Bank data ────────────────────────────────────────────────────────────────
export interface Bank {
  id: string;
  name: string;
  shortName: string;
  type: "Loan" | "Leasing" | "Both";
  rateMin: number;
  rateMax: number;
  maxTenure: number;
  color: string;
}

export const BANKS: Bank[] = [
  { id: "boc",  name: "Bank of Ceylon",        shortName: "BOC",        type: "Loan",    rateMin: 12.0, rateMax: 13.0, maxTenure: 60, color: "#818cf8" },
  { id: "com",  name: "Commercial Bank",        shortName: "Com. Bank",  type: "Leasing", rateMin: 12.5, rateMax: 13.5, maxTenure: 84, color: "#a78bfa" },
  { id: "hnb",  name: "Hatton National Bank",   shortName: "HNB",        type: "Leasing", rateMin: 11.5, rateMax: 12.5, maxTenure: 84, color: "#c4b5fd" },
  { id: "pan",  name: "Pan Asia Banking Corp",  shortName: "Pan Asia",   type: "Leasing", rateMin: 12.0, rateMax: 12.5, maxTenure: 60, color: "#7dd3fc" },
  { id: "sey",  name: "Seylan Bank",            shortName: "Seylan",     type: "Loan",    rateMin: 13.0, rateMax: 14.0, maxTenure: 84, color: "#6ee7b7" },
  { id: "ndb",  name: "National Dev. Bank",     shortName: "NDB",        type: "Loan",    rateMin: 12.5, rateMax: 13.5, maxTenure: 60, color: "#fcd34d" },
  { id: "peo",  name: "People's Bank",          shortName: "People's",   type: "Loan",    rateMin: 12.0, rateMax: 13.0, maxTenure: 60, color: "#fb923c" },
  { id: "dfc",  name: "DFCC Bank",              shortName: "DFCC",       type: "Both",    rateMin: 13.0, rateMax: 14.0, maxTenure: 84, color: "#f87171" },
];

// ─── Formula-based cost parameters ───────────────────────────────────────────
export interface CostParams {
  // Fuel
  monthlyMileage: number;       // km/month
  fuelEfficiency: number;       // km/litre (vehicle fuel efficiency)
  fuelType: FuelType;           // petrol92 | petrol95 | diesel
  // Insurance (IRCSL benchmark)
  annualInsuranceRate: number;  // % of vehicle value per year
  // Maintenance
  maintenanceBase: number;      // Rs. fixed base per month
  maintenancePerKm: number;     // Rs. per km (wear-based)
  // Modification (amortised monthly)
  modificationMonthly: number;  // Rs./month
  // Other (parking, tolls, registration)
  otherCosts: number;           // Rs./month
}

// ─── Default parameters per vehicle category ─────────────────────────────────
// These serve as the "initial state" / research estimates.
// Sources: CPC fuel prices, IRCSL premium bands, industry maintenance data.
export const DEFAULT_COST_PARAMS: CostParams[] = [
  // Rs. 4M — typically compact / small sedan
  {
    monthlyMileage: 1500, fuelEfficiency: 14, fuelType: "petrol92",
    annualInsuranceRate: 2.5,
    maintenanceBase: 3500, maintenancePerKm: 1.0,
    modificationMonthly: 2000, otherCosts: 3000,
  },
  // Rs. 8M — mid-size sedan / crossover
  {
    monthlyMileage: 2000, fuelEfficiency: 11, fuelType: "petrol92",
    annualInsuranceRate: 2.2,
    maintenanceBase: 5000, maintenancePerKm: 1.5,
    modificationMonthly: 3500, otherCosts: 4500,
  },
  // Rs. 12M — SUV / premium sedan
  {
    monthlyMileage: 2000, fuelEfficiency: 9, fuelType: "petrol95",
    annualInsuranceRate: 2.0,
    maintenanceBase: 8000, maintenancePerKm: 2.0,
    modificationMonthly: 5000, otherCosts: 6000,
  },
  // Rs. 16M — luxury SUV
  {
    monthlyMileage: 2500, fuelEfficiency: 8, fuelType: "petrol95",
    annualInsuranceRate: 1.8,
    maintenanceBase: 11000, maintenancePerKm: 2.5,
    modificationMonthly: 7000, otherCosts: 8000,
  },
  // Rs. 20M — premium / luxury
  {
    monthlyMileage: 2500, fuelEfficiency: 7, fuelType: "petrol95",
    annualInsuranceRate: 1.6,
    maintenanceBase: 14000, maintenancePerKm: 3.0,
    modificationMonthly: 10000, otherCosts: 10000,
  },
];

// ─── Formula functions ────────────────────────────────────────────────────────

/**
 * Fuel Cost Formula
 * = (Monthly Mileage / Fuel Efficiency) × Fuel Price per Litre
 * Source: CPC/Lanka IOC published pump prices
 */
export function calcFuelCost(
  monthlyMileage: number,
  fuelEfficiency: number,
  fuelType: FuelType
): number {
  const litresUsed = monthlyMileage / fuelEfficiency;
  return litresUsed * FUEL_PRICES[fuelType];
}

/**
 * Insurance Cost Formula
 * = Vehicle Value × Annual Premium Rate / 12
 * Source: IRCSL comprehensive motor insurance benchmarks
 */
export function calcInsuranceCost(
  vehicleValue: number,
  annualRatePercent: number
): number {
  return (vehicleValue * annualRatePercent / 100) / 12;
}

/**
 * Maintenance Cost Formula
 * = Base Rate + (Monthly Mileage × Per-km Rate)
 * Base covers scheduled servicing; per-km covers wear-based costs
 */
export function calcMaintenanceCost(
  maintenanceBase: number,
  monthlyMileage: number,
  perKmRate: number
): number {
  return maintenanceBase + monthlyMileage * perKmRate;
}

/**
 * Total Monthly Ownership Cost — Equation (2) from research proposal
 * Ctotal = EMI + Cfuel + Cinsurance + Cmaintenance + Cmodification + Cother
 */
export function calcOwnershipCosts(vehicleValue: number, params: CostParams) {
  const fuel        = calcFuelCost(params.monthlyMileage, params.fuelEfficiency, params.fuelType);
  const insurance   = calcInsuranceCost(vehicleValue, params.annualInsuranceRate);
  const maintenance = calcMaintenanceCost(params.maintenanceBase, params.monthlyMileage, params.maintenancePerKm);
  const modification = params.modificationMonthly;
  const other       = params.otherCosts;
  return { fuel, insurance, maintenance, modification, other };
}

// ─── Legacy static estimates (kept for dashboard reference / heatmap) ─────────
export function getStaticCosts(categoryIndex: number) {
  const p = DEFAULT_COST_PARAMS[categoryIndex];
  return calcOwnershipCosts(VEHICLE_CATEGORIES[categoryIndex], p);
}

// ─── EMI & financial formulas ─────────────────────────────────────────────────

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
    rows.push({ month: m, openingBalance: balance, emiAmount: emi, interest, principal: principalPaid, closingBalance: closing });
    balance = closing;
  }
  return rows;
}

export function formatLKR(amount: number, compact = false): string {
  if (compact) {
    if (amount >= 1_000_000) return `Rs. ${(amount / 1_000_000).toFixed(1)}M`;
    if (amount >= 1_000)     return `Rs. ${(amount / 1_000).toFixed(0)}K`;
  }
  return `Rs. ${Math.round(amount).toLocaleString("en-LK")}`;
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}
