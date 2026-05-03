const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function get<T>(path: string): Promise<T> {
  const r = await fetch(`${API}${path}`);
  if (!r.ok) throw new Error(`${r.status}`);
  return r.json();
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const r = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`${r.status}`);
  return r.json();
}

export const api = {
  status: () => get<Status>("/api/status"),
  history: (d = 310) => get<History>(`/api/history?days=${d}`),
  golden: () => get<Golden>("/api/golden-batch"),
  materials: () => get<Materials>("/api/materials"),
  alerts: () => get<Alert[]>("/api/alerts"),
  correlations: () => get<Correlation[]>("/api/correlations"),
  pnl: () => get<PnlRec[]>("/api/pnl/history"),
  carbon: () => get<CarbonRec[]>("/api/carbon"),
  predict: (p: PredictReq) => post<PredictRes>("/api/predict", p),
  optimize: (p: PredictReq) => post<OptimizeRes>("/api/optimize", p),
};

export interface Status {
  date: string; production: number; fuel_rate: number; coke_rate: number;
  pci_rate: number; slag_rate: number; wind_volume: number;
  fsi: { fsi: number; components: Record<string, number>; weights: Record<string, number> };
  pnl: Pnl; averages: { production: number; fuel_rate: number; coke_rate: number };
  golden: { production: number; fuel_rate: number; coke_rate: number };
  raw_materials: Record<string, number>;
  burden_mix: { sinter_pct: number; pellet_pct: number; iron_ore_pct: number };
}
export interface Pnl { revenue_lakhs: number; coke_cost_lakhs: number; pci_cost_lakhs: number; other_cost_lakhs: number; ebitda_lakhs: number; cost_per_thm: number }
export interface History { dates: string[]; production: number[]; fuel_rate: number[]; coke_rate: number[]; pci_rate: number[]; slag_rate: number[]; wind_volume: number[]; fsi: number[]; ebitda_lakhs: number[]; sinter_pct: number[]; pellet_pct: number[]; iron_ore_pct: number[]; sinter_fe: number[]; coke_m40: number[]; coke_m10: number[]; pellet_fe: number[] }
export interface Golden { n_days: number; avg_production: number; avg_fuel_rate: number; avg_coke_rate: number; ranges: Record<string, { mean: number; min: number; max: number; p25: number; p75: number }>; dates: string[] }
export interface Materials { dates: string[]; sinter: Record<string, number[]>; coke: Record<string, number[]>; pellet: Record<string, number[]>; iron_ore: Record<string, number[]>; golden_ranges: Record<string, { mean: number; min: number; max: number; p25: number; p75: number }> }
export interface Alert { severity: "warning" | "good" | "critical" | "info"; parameter: string; message: string; impact_lakhs: number }
export interface Correlation { parameter: string; category: string; pearson_r: number; r_squared: number; q_spread: number; classification: string }
export interface PnlRec { date: string; production: number; revenue_lakhs: number; coke_cost_lakhs: number; pci_cost_lakhs: number; other_cost_lakhs: number; ebitda_lakhs: number; cost_per_thm: number }
export interface CarbonRec { date: string; co2_total_mt: number; co2_per_thm: number; co2_from_coke_mt: number; co2_from_pci_mt: number; production: number }
export interface PredictReq { sinter_fe?: number; sinter_sio2?: number; sinter_al2o3?: number; sinter_basicity?: number; sinter_mps?: number; jspl_coke_ash?: number; jspl_coke_fc?: number; jspl_coke_moisture?: number; coke_m40?: number; coke_m10?: number; coke_csr?: number; coke_cri?: number; pellet_fe?: number; pellet_sio2?: number; pellet_al2o3?: number; pellet_mps?: number; pellet_moisture?: number; iron_ore_fe?: number; iron_ore_sio2?: number; iron_ore_al2o3?: number; iron_ore_pct?: number; sinter_pct?: number; pellet_pct?: number; wind_volume?: number; pci_rate?: number }
export interface PredictRes { production: number; coke_rate: number; fuel_rate: number; pci_rate: number; confidence: { production_ci: number; coke_rate_ci: number }; pnl: Pnl; pnl_vs_avg: number; feature_importance: Record<string, Record<string, number>> }
export interface OptimizeRes { optimal: Record<string, number>; predicted: { production: number; coke_rate: number; fuel_rate: number }; pnl: Pnl; savings_vs_current_lakhs: number; savings_annual_cr: number }
