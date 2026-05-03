"use client";
import { useEffect, useState, useCallback } from "react";
import {
  Activity, Layers, Brain, Shield, ClipboardList, Leaf,
  AlertTriangle, AlertCircle, TrendingUp, TrendingDown,
  Flame, Wind, Droplets, Gauge, Thermometer, Zap, Settings,
  ArrowUpRight, ArrowDownRight, Check, FlaskConical, BarChart3,
  Target, DollarSign, ChevronRight,
} from "lucide-react";
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ReferenceLine, ReferenceArea, ComposedChart, Scatter,
} from "recharts";
import { api } from "@/lib/api";
import type {
  Status, History, Golden, Alert as TAlert, PredictReq,
  PredictRes, OptimizeRes, PnlRec, CarbonRec, Correlation, Materials,
} from "@/lib/api";

/* ─── Design tokens ─────────────────────────────────────────── */
const C = {
  bgPri: "#0A0A0F", bgSec: "#12121A", bgTer: "#1A1A25", bgElev: "#222230",
  bordSub: "#2A2A3A", bordDef: "#3A3A4A",
  txtPri: "#E8E8ED", txtSec: "#9898A8", txtTer: "#5E5E70",
  mol900: "#FF4D1A", mol700: "#FF7A33", mol500: "#FFAA4D", mol300: "#FFD699",
  gas900: "#2D7DD2", gas700: "#4A9AE8", gas500: "#6DB5F5", gas300: "#A3D1FA",
  stab500: "#2ECC71", stab300: "#7DDFAA", carb500: "#8B5CF6", carb300: "#B794F6",
  slag: "#C49A6C",
};

const MODULES = [
  { id: "pulse", label: "Furnace Pulse", icon: Activity, accent: C.mol500 },
  { id: "materials", label: "Raw Materials", icon: Layers, accent: C.gas500 },
  { id: "engine", label: "Decision Engine", icon: Brain, accent: C.stab500 },
  { id: "hearth", label: "Hearth Health", icon: Shield, accent: C.mol700 },
  { id: "ops", label: "Operations", icon: ClipboardList, accent: C.gas700 },
  { id: "carbon", label: "Carbon Tracker", icon: Leaf, accent: C.carb500 },
] as const;
type Mod = (typeof MODULES)[number]["id"];

function fsiColor(s: number) { return s >= 80 ? C.stab500 : s >= 60 ? C.mol500 : s >= 30 ? C.mol700 : C.mol900; }
function fmt(v: number) { return v >= 100 ? `₹${(v / 100).toFixed(1)} Cr` : `₹${v.toFixed(1)}L`; }

/* ─── Tiny tooltip for recharts ────────────────────────────── */
function Tip({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-bg-elevated border border-border-default rounded-lg px-3 py-2 shadow-xl text-xs">
      <p className="text-text-tertiary font-ui mb-0.5">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="font-data" style={{ color: p.color }}>
          {p.name}: {typeof p.value === "number" ? p.value.toLocaleString() : p.value}
        </p>
      ))}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   ROOT
   ═══════════════════════════════════════════════════════════════ */
export default function App() {
  const [mod, setMod] = useState<Mod>("pulse");
  const [st, setSt] = useState<Status | null>(null);
  const [hist, setHist] = useState<History | null>(null);
  const [gld, setGld] = useState<Golden | null>(null);
  const [alerts, setAlerts] = useState<TAlert[]>([]);
  const [mats, setMats] = useState<Materials | null>(null);
  const [pnlH, setPnlH] = useState<PnlRec[]>([]);
  const [carbH, setCarbH] = useState<CarbonRec[]>([]);
  const [corr, setCorr] = useState<Correlation[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  // Decision Engine
  const [ctrl, setCtrl] = useState<PredictReq>({
    sinter_pct: 59.6, pellet_pct: 32.5, iron_ore_pct: 7.5, wind_volume: 2783, pci_rate: 179,
  });
  const [pred, setPred] = useState<PredictRes | null>(null);
  const [opt, setOpt] = useState<OptimizeRes | null>(null);
  const [simBusy, setSimBusy] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [s, h, g, a, m, p, c, cr] = await Promise.all([
          api.status(), api.history(), api.golden(), api.alerts(),
          api.materials(), api.pnl(), api.carbon(), api.correlations(),
        ]);
        setSt(s); setHist(h); setGld(g); setAlerts(a);
        setMats(m); setPnlH(p); setCarbH(c); setCorr(cr);
        setCtrl(prev => ({ ...prev, sinter_pct: s.burden_mix.sinter_pct, pellet_pct: s.burden_mix.pellet_pct, iron_ore_pct: s.burden_mix.iron_ore_pct, wind_volume: s.wind_volume, pci_rate: s.pci_rate }));
      } catch (e) { setErr(e instanceof Error ? e.message : "Connection failed"); }
      setLoading(false);
    })();
  }, []);

  const runSim = useCallback(async () => {
    if (!st) return;
    setSimBusy(true);
    try {
      const p: PredictReq = {
        sinter_fe: st.raw_materials.sinter_fe, sinter_sio2: st.raw_materials.sinter_sio2,
        sinter_al2o3: st.raw_materials.sinter_al2o3, sinter_basicity: st.raw_materials.sinter_basicity,
        sinter_mps: 16.33, jspl_coke_ash: 13.15, jspl_coke_fc: 86.06, jspl_coke_moisture: 3.71,
        coke_m40: st.raw_materials.coke_m40, coke_m10: st.raw_materials.coke_m10,
        coke_csr: st.raw_materials.coke_csr, coke_cri: st.raw_materials.coke_cri,
        pellet_fe: st.raw_materials.pellet_fe, pellet_sio2: 4.55, pellet_al2o3: st.raw_materials.pellet_al2o3,
        pellet_mps: 11.58, pellet_moisture: 1.98, iron_ore_fe: st.raw_materials.iron_ore_fe,
        iron_ore_sio2: 2.43, iron_ore_al2o3: 2.01, ...ctrl,
      };
      const [pr, op] = await Promise.all([api.predict(p), api.optimize(p)]);
      setPred(pr); setOpt(op);
    } catch { /* */ }
    setSimBusy(false);
  }, [st, ctrl]);

  useEffect(() => { if (mod === "engine" && st && !pred) runSim(); }, [mod, st, pred, runSim]);

  /* ─── Loading / Error ──────────────────────────────────────── */
  if (loading) return (
    <div className="h-screen flex items-center justify-center" style={{ background: C.bgPri }}>
      <div className="flex flex-col items-center gap-4">
        <Flame className="w-10 h-10 animate-breathe" style={{ color: C.mol500 }} />
        <p className="text-sm font-ui" style={{ color: C.txtSec }}>Loading BF2 Digital Twin…</p>
      </div>
    </div>
  );
  if (err) return (
    <div className="h-screen flex items-center justify-center" style={{ background: C.bgPri }}>
      <div className="rounded-xl p-8 max-w-md text-center" style={{ background: C.bgSec, border: `1px solid ${C.mol900}30` }}>
        <AlertTriangle className="w-8 h-8 mx-auto mb-3" style={{ color: C.mol500 }} />
        <p className="font-ui text-base mb-2" style={{ color: C.txtPri }}>Connection Error</p>
        <p className="font-ui text-sm mb-4" style={{ color: C.txtSec }}>{err}</p>
        <code className="text-xs font-data" style={{ color: C.txtTer }}>Run: python3 backend/main.py</code>
      </div>
    </div>
  );
  if (!st || !hist || !gld) return null;

  // Chart data
  const hc = hist.dates.map((d, i) => ({
    d: d.slice(5), prod: hist.production[i], fr: hist.fuel_rate[i], cr: hist.coke_rate[i],
    fsi: hist.fsi[i], ebitda: hist.ebitda_lakhs[i], pci: hist.pci_rate[i],
    wv: hist.wind_volume[i], m40: hist.coke_m40[i], sfe: hist.sinter_fe[i],
  }));

  return (
    <div className="h-screen flex flex-col overflow-hidden" style={{ background: C.bgPri, color: C.txtPri }}>
      {/* ═══ TOP BAR ════════════════════════════════════════════ */}
      <header className="h-13 flex items-center px-4 shrink-0 z-20 border-b"
        style={{ background: C.bgSec, borderColor: C.bordSub }}>
        <Flame className="w-5 h-5 mr-2" style={{ color: C.mol500 }} />
        <span className="font-semibold text-[15px] font-ui tracking-tight mr-6">BF2 Digital Twin</span>

        {/* FSI pill */}
        <div className="flex items-center gap-1.5 rounded-full px-3 py-1 mr-5" style={{ background: C.bgTer }}>
          <span className="text-[11px] font-ui" style={{ color: C.txtSec }}>FSI</span>
          <span className="text-sm font-data font-bold" style={{ color: fsiColor(st.fsi.fsi) }}>{Math.round(st.fsi.fsi)}</span>
        </div>

        {/* Module tabs */}
        <nav className="flex items-center gap-0.5">
          {MODULES.map(m => {
            const I = m.icon; const on = mod === m.id;
            return (
              <button key={m.id} onClick={() => setMod(m.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[13px] font-ui transition-all duration-150"
                style={{
                  background: on ? C.bgTer : "transparent", color: on ? C.txtPri : C.txtSec,
                  border: on ? `1px solid ${C.bordDef}` : "1px solid transparent",
                }}>
                <I className="w-3.5 h-3.5" style={{ color: on ? m.accent : undefined }} />
                <span className="hidden xl:inline">{m.label}</span>
              </button>
            );
          })}
        </nav>

        <span className="ml-auto text-xs font-data" style={{ color: C.txtTer }}>{st.date}</span>
      </header>

      {/* ═══ MAIN CANVAS ═══════════════════════════════════════ */}
      <main className="flex-1 overflow-y-auto p-4 lg:p-5">
        {mod === "pulse" && <Pulse st={st} hc={hc} gld={gld} alerts={alerts} />}
        {mod === "materials" && mats && <RawMat st={st} gld={gld} hc={hc} />}
        {mod === "engine" && <Engine st={st} ctrl={ctrl} setCtrl={setCtrl} pred={pred} opt={opt} runSim={runSim} busy={simBusy} gld={gld} />}
        {mod === "hearth" && <Hearth />}
        {mod === "ops" && <Ops hc={hc} pnlH={pnlH} corr={corr} gld={gld} />}
        {mod === "carbon" && <Carbon data={carbH} />}
      </main>
    </div>
  );
}

/* ─── Shared small components ──────────────────────────────── */

function KPI({ label, value, unit, golden, better, actual, avg, icon: I, accent }: {
  label: string; value: string | number; unit: string; golden?: number;
  better?: "high" | "low"; actual?: number; avg?: number; icon?: React.ElementType; accent?: string;
}) {
  const bord = accent || C.bordSub;
  let trendEl = null;
  if (actual !== undefined && avg !== undefined && avg !== 0) {
    const d = actual - avg; const pct = Math.abs(d / avg * 100).toFixed(1);
    const good = better === "high" ? d >= 0 : d <= 0;
    const Arrow = d >= 0 ? ArrowUpRight : ArrowDownRight;
    trendEl = <span className="flex items-center gap-0.5 text-[11px] font-data" style={{ color: good ? C.stab500 : C.mol700 }}><Arrow className="w-3 h-3" />{pct}%</span>;
  }
  return (
    <div className="rounded-lg p-4 transition-all duration-150 hover:-translate-y-px"
      style={{ background: C.bgSec, border: `1px solid ${C.bordSub}`, borderLeft: `3px solid ${bord}` }}>
      <div className="flex items-center justify-between mb-1">
        <span className="text-[11px] font-ui flex items-center gap-1.5" style={{ color: C.txtSec }}>
          {I && <I className="w-3.5 h-3.5" />}{label}
        </span>
        {trendEl}
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="text-[22px] font-data font-bold leading-none">{typeof value === "number" ? value.toLocaleString() : value}</span>
        <span className="text-[11px] font-data" style={{ color: C.txtTer }}>{unit}</span>
      </div>
      {golden !== undefined && (
        <div className="mt-1.5 flex items-center gap-1">
          <Target className="w-3 h-3" style={{ color: C.stab500 }} />
          <span className="text-[10px] font-data" style={{ color: C.txtTer }}>Golden: {golden.toLocaleString()} {unit}</span>
        </div>
      )}
    </div>
  );
}

function Slider({ label, value, min, max, step, unit, onChange }: {
  label: string; value: number; min: number; max: number; step: number; unit: string; onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-baseline">
        <span className="text-[11px] font-ui" style={{ color: C.txtSec }}>{label}</span>
        <span className="text-[13px] font-data">{value.toFixed(step < 1 ? 1 : 0)} <span style={{ color: C.txtTer }}>{unit}</span></span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(+e.target.value)}
        className="w-full h-1 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2"
        style={{
          background: `linear-gradient(to right, ${C.gas700} ${((value - min) / (max - min)) * 100}%, ${C.bgTer} ${((value - min) / (max - min)) * 100}%)`,
          // @ts-expect-error -- inline style for webkit thumb
          "--webkit-slider-thumb-bg": C.gas700,
        }}
      />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MODULE 1 — FURNACE PULSE
   ═══════════════════════════════════════════════════════════════ */
function Pulse({ st, hc, gld, alerts }: { st: Status; hc: Array<Record<string, number | string>>; gld: Golden; alerts: TAlert[] }) {
  const fsi = st.fsi;
  const col = fsiColor(fsi.fsi);
  const compLabels: Record<string, string> = {
    production: "Production", fuel_efficiency: "Fuel Eff.", raw_material_quality: "Input Quality",
    gas_utilization: "Gas Util.", permeability: "Permeability", thermal_stability: "Thermal",
  };

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Row 1 */}
      <div className="grid grid-cols-12 gap-4">
        {/* FSI Gauge */}
        <div className="col-span-12 lg:col-span-3 rounded-lg p-5 flex flex-col items-center justify-center" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
          <div className="relative w-36 h-36 animate-breathe">
            <svg viewBox="0 0 120 120" className="w-full h-full">
              <circle cx="60" cy="60" r="52" fill="none" stroke={C.bordSub} strokeWidth="5" />
              <circle cx="60" cy="60" r="52" fill="none" stroke={col} strokeWidth="5"
                strokeDasharray={`${(fsi.fsi / 100) * 326.73} 326.73`} strokeLinecap="round"
                transform="rotate(-90 60 60)" style={{ filter: `drop-shadow(0 0 10px ${col}50)`, transition: "stroke-dasharray 0.5s" }} />
              <text x="60" y="54" textAnchor="middle" fill={col} fontSize="30" fontWeight="700" fontFamily="JetBrains Mono, monospace">{Math.round(fsi.fsi)}</text>
              <text x="60" y="72" textAnchor="middle" fill={C.txtSec} fontSize="10" fontFamily="Inter, sans-serif">FSI Score</text>
            </svg>
          </div>
          <div className="grid grid-cols-3 gap-x-3 gap-y-1 mt-3 w-full max-w-[280px]">
            {Object.entries(fsi.components).map(([k, v]) => (
              <div key={k} className="flex flex-col items-center">
                <div className="w-full h-1 rounded-full overflow-hidden" style={{ background: C.bgTer }}>
                  <div className="h-full rounded-full" style={{ width: `${v}%`, background: fsiColor(v), transition: "width 0.3s" }} />
                </div>
                <span className="text-[9px] mt-0.5 font-ui" style={{ color: C.txtTer }}>{compLabels[k] || k}</span>
              </div>
            ))}
          </div>
        </div>

        {/* KPI cards */}
        <div className="col-span-12 lg:col-span-5 grid grid-cols-2 gap-3">
          <KPI label="Production" value={st.production} unit="MT/day" icon={BarChart3}
            golden={gld.avg_production} better="high" actual={st.production} avg={st.averages.production}
            accent={st.production >= st.averages.production ? C.stab500 : C.mol500} />
          <KPI label="Fuel Rate" value={st.fuel_rate} unit="kg/thm" icon={Flame}
            golden={gld.avg_fuel_rate} better="low" actual={st.fuel_rate} avg={st.averages.fuel_rate}
            accent={st.fuel_rate <= st.averages.fuel_rate ? C.stab500 : C.mol500} />
          <KPI label="Coke Rate" value={st.coke_rate} unit="kg/thm" icon={Layers}
            golden={gld.avg_coke_rate} better="low" actual={st.coke_rate} avg={st.averages.coke_rate}
            accent={st.coke_rate <= st.averages.coke_rate ? C.stab500 : C.mol700} />
          <KPI label="EBITDA Today" value={fmt(st.pnl.ebitda_lakhs)} unit="" icon={DollarSign} accent={C.gas700} />
        </div>

        {/* Alerts */}
        <div className="col-span-12 lg:col-span-4 rounded-lg p-4 max-h-[340px] overflow-y-auto" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
          <h3 className="text-[12px] font-semibold font-ui flex items-center gap-1.5 mb-3" style={{ color: C.txtSec }}>
            <AlertCircle className="w-3.5 h-3.5" style={{ color: C.mol500 }} />Alerts &amp; Events
          </h3>
          {alerts.map((a, i) => {
            const bc = a.severity === "good" ? C.stab500 : a.severity === "critical" ? C.mol900 : C.mol500;
            const Ic = a.severity === "good" ? Check : AlertTriangle;
            return (
              <div key={i} className="py-2.5 px-3 rounded-md mb-2 animate-slide-in"
                style={{ background: `${bc}08`, borderLeft: `3px solid ${bc}` }}>
                <div className="flex items-start gap-2">
                  <Ic className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: bc }} />
                  <div>
                    <p className="text-[12px] font-ui leading-snug" style={{ color: C.txtPri }}>{a.message}</p>
                    {a.impact_lakhs > 0 && <p className="text-[10px] font-data mt-0.5" style={{ color: C.txtTer }}>Est. impact: {fmt(a.impact_lakhs)}/day</p>}
                  </div>
                </div>
              </div>
            );
          })}
          {/* Simulated events */}
          {[
            { t: "14:32", s: "warning" as const, txt: "Gas utilization dipped below 45% threshold", det: "Consider widening ore distribution to rings 8-10" },
            { t: "11:15", s: "info" as const, txt: "Coke batch change — new CSR: 66.8", det: "Within golden range. No action needed." },
            { t: "09:00", s: "good" as const, txt: "Shift A production on track: 1,420 MT at 9h", det: undefined },
          ].map((e, i) => {
            const dc: Record<string, string> = { critical: C.mol900, warning: C.mol500, good: C.stab500, info: C.gas700 };
            return (
              <div key={i} className="flex gap-2.5 py-2 border-t" style={{ borderColor: C.bordSub }}>
                <span className="text-[10px] font-data shrink-0 w-10 pt-0.5" style={{ color: C.txtTer }}>{e.t}</span>
                <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ background: dc[e.s] }} />
                <div>
                  <p className="text-[12px] font-ui leading-snug" style={{ color: C.txtPri }}>{e.txt}</p>
                  {e.det && <p className="text-[10px] font-ui mt-0.5" style={{ color: C.txtSec }}>{e.det}</p>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Row 2 — Furnace viz + charts */}
      <div className="grid grid-cols-12 gap-4">
        {/* Furnace cross-section */}
        <div className="col-span-12 lg:col-span-3 rounded-lg p-4 flex flex-col items-center" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
          <h3 className="text-[12px] font-semibold font-ui mb-2 self-start" style={{ color: C.txtSec }}>Furnace State</h3>
          <svg viewBox="0 0 200 300" className="w-44 h-60" style={{ filter: `drop-shadow(0 0 12px ${col}15)` }}>
            <defs>
              <linearGradient id="fg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={C.gas900} stopOpacity="0.12" />
                <stop offset="35%" stopColor={C.stab500} stopOpacity="0.08" />
                <stop offset="65%" stopColor={C.mol500} stopOpacity="0.18" />
                <stop offset="100%" stopColor={C.mol900} stopOpacity="0.35" />
              </linearGradient>
              <linearGradient id="mg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={C.mol700} stopOpacity="0.6" /><stop offset="100%" stopColor={C.mol900} stopOpacity="0.8" />
              </linearGradient>
            </defs>
            <path d="M65,15 L135,15 L145,35 L55,35 Z" fill="url(#fg)" stroke={C.bordDef} strokeWidth="1.2" />
            <path d="M55,35 L145,35 L150,130 L50,130 Z" fill="url(#fg)" stroke={C.bordDef} strokeWidth="1.2" />
            <path d="M50,130 L150,130 L155,155 L45,155 Z" fill="url(#fg)" stroke={C.bordDef} strokeWidth="1.2" />
            <path d="M45,155 L155,155 L140,195 L60,195 Z" fill="url(#fg)" stroke={C.bordDef} strokeWidth="1.2" />
            {[65, 80, 100, 120, 135].map((x, i) => (
              <circle key={i} cx={x} cy={195} r="3.5" fill={C.gas700} stroke={C.gas500} strokeWidth="0.8">
                <animate attributeName="opacity" values="0.6;1;0.6" dur="2.5s" begin={`${i * 0.3}s`} repeatCount="indefinite" />
              </circle>
            ))}
            <rect x="60" y="195" width="80" height="65" rx="2" fill="url(#fg)" stroke={C.bordDef} strokeWidth="1.2" />
            <ellipse cx="100" cy="243" rx="34" ry="10" fill="url(#mg)">
              <animate attributeName="ry" values="10;11;10" dur="3s" repeatCount="indefinite" />
            </ellipse>
            <rect x="60" y="260" width="80" height="10" rx="2" fill={C.bgTer} stroke={C.bordDef} strokeWidth="1.2" />
            <line x1="53" y1="50" x2="147" y2="50" stroke={C.gas500} strokeWidth="0.8" strokeDasharray="3 2" opacity="0.4" />
            {[["Throat", 25], ["Shaft", 82], ["Belly", 142], ["Bosh", 178], ["Tuyeres", 198], ["Hearth", 235]].map(([l, y]) => (
              <text key={l as string} x="165" y={y as number} fill={l === "Tuyeres" ? C.gas700 : l === "Hearth" ? C.mol700 : C.txtTer} fontSize="7" fontFamily="Inter,sans-serif">{l as string}</text>
            ))}
          </svg>
          <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 mt-2 text-[10px] font-data w-full" style={{ color: C.txtTer }}>
            <div className="flex justify-between"><span>Wind Vol</span><span style={{ color: C.txtPri }}>{st.wind_volume.toLocaleString()}</span></div>
            <div className="flex justify-between"><span>Slag Rate</span><span style={{ color: C.txtPri }}>{st.slag_rate}</span></div>
            <div className="flex justify-between"><span>PCI Rate</span><span style={{ color: C.txtPri }}>{st.pci_rate}</span></div>
            <div className="flex justify-between"><span>S / P / I</span><span style={{ color: C.txtPri }}>{st.burden_mix.sinter_pct}/{st.burden_mix.pellet_pct}/{st.burden_mix.iron_ore_pct}</span></div>
          </div>
        </div>

        {/* Production chart */}
        <div className="col-span-12 lg:col-span-4 rounded-lg p-4" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
          <h3 className="text-[12px] font-semibold font-ui mb-2" style={{ color: C.txtSec }}>Production — 60 days</h3>
          <ResponsiveContainer width="100%" height={200}>
            <ComposedChart data={hc.slice(-60)}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.bordSub} />
              <XAxis dataKey="d" tick={{ fill: C.txtTer, fontSize: 10 }} interval={9} />
              <YAxis tick={{ fill: C.txtTer, fontSize: 10 }} domain={[2800, 5000]} />
              <Tooltip content={<Tip />} />
              <ReferenceArea y1={gld.ranges["Production (MT/day)"]?.p25} y2={gld.ranges["Production (MT/day)"]?.p75} fill={C.stab500} fillOpacity={0.05} />
              <Area type="monotone" dataKey="prod" stroke={C.mol500} fill={C.mol500} fillOpacity={0.06} strokeWidth={1.5} dot={false} name="Production (MT)" />
              <ReferenceLine y={gld.avg_production} stroke={C.stab500} strokeDasharray="4 3" strokeWidth={1} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* Fuel Rate chart */}
        <div className="col-span-12 lg:col-span-5 rounded-lg p-4" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
          <h3 className="text-[12px] font-semibold font-ui mb-2" style={{ color: C.txtSec }}>Fuel Rate — 60 days</h3>
          <ResponsiveContainer width="100%" height={200}>
            <ComposedChart data={hc.slice(-60)}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.bordSub} />
              <XAxis dataKey="d" tick={{ fill: C.txtTer, fontSize: 10 }} interval={9} />
              <YAxis tick={{ fill: C.txtTer, fontSize: 10 }} domain={[520, 650]} />
              <Tooltip content={<Tip />} />
              <ReferenceArea y1={gld.ranges["Fuel Rate (kg/thm)"]?.p25} y2={gld.ranges["Fuel Rate (kg/thm)"]?.p75} fill={C.stab500} fillOpacity={0.05} />
              <Area type="monotone" dataKey="fr" stroke={C.gas700} fill={C.gas700} fillOpacity={0.06} strokeWidth={1.5} dot={false} name="Fuel Rate (kg/thm)" />
              <ReferenceLine y={gld.avg_fuel_rate} stroke={C.stab500} strokeDasharray="4 3" strokeWidth={1} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 3 — FSI trend */}
      <div className="rounded-lg p-4" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
        <h3 className="text-[12px] font-semibold font-ui mb-2" style={{ color: C.txtSec }}>Furnace Stability Index — 60 Day Trend</h3>
        <ResponsiveContainer width="100%" height={140}>
          <AreaChart data={hc.slice(-60)}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.bordSub} />
            <XAxis dataKey="d" tick={{ fill: C.txtTer, fontSize: 10 }} interval={9} />
            <YAxis tick={{ fill: C.txtTer, fontSize: 10 }} domain={[40, 100]} />
            <Tooltip content={<Tip />} />
            <ReferenceArea y1={80} y2={100} fill={C.stab500} fillOpacity={0.04} />
            <ReferenceArea y1={60} y2={80} fill={C.mol500} fillOpacity={0.03} />
            <Area type="monotone" dataKey="fsi" stroke={C.mol500} fill={C.mol500} fillOpacity={0.08} strokeWidth={1.5} dot={false} name="FSI" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MODULE 2 — RAW MATERIALS
   ═══════════════════════════════════════════════════════════════ */
function RawMat({ st, gld, hc }: { st: Status; gld: Golden; hc: Array<Record<string, number | string>> }) {
  const gr = gld.ranges;
  function Dot({ ok }: { ok: boolean }) { return <span className="w-1.5 h-1.5 rounded-full inline-block ml-1" style={{ background: ok ? C.stab500 : C.mol500 }} />; }
  function inR(v: number, key: string) { const r = gr[key]; return r ? v >= r.p25 && v <= r.p75 : true; }

  const matGroups = [
    { name: "Sinter", icon: Layers, color: C.mol500, items: [
      { l: "Fe(T)", v: st.raw_materials.sinter_fe, u: "%", k: "Sinter Fe(T) %" },
      { l: "SiO₂", v: st.raw_materials.sinter_sio2, u: "%", k: "Sinter SiO₂ %" },
      { l: "Al₂O₃", v: st.raw_materials.sinter_al2o3, u: "%", k: "Sinter Al₂O₃ %" },
      { l: "Basicity", v: st.raw_materials.sinter_basicity, u: "", k: "Sinter Basicity (B2)" },
    ]},
    { name: "Coke Physical", icon: Flame, color: C.mol700, items: [
      { l: "M40 (Strength)", v: st.raw_materials.coke_m40, u: "", k: "Coke M40" },
      { l: "M10 (Abrasion)", v: st.raw_materials.coke_m10, u: "", k: "Coke M10" },
      { l: "CSR", v: st.raw_materials.coke_csr, u: "", k: "Coke CSR" },
      { l: "CRI", v: st.raw_materials.coke_cri, u: "", k: "Coke CRI" },
    ]},
    { name: "Pellet", icon: Droplets, color: C.gas500, items: [
      { l: "Fe(T)", v: st.raw_materials.pellet_fe, u: "%", k: "Pellet Fe(T) %" },
      { l: "Al₂O₃", v: st.raw_materials.pellet_al2o3, u: "%", k: "Pellet Al₂O₃ %" },
    ]},
    { name: "Iron Ore", icon: Gauge, color: C.slag, items: [
      { l: "Fe(T)", v: st.raw_materials.iron_ore_fe, u: "%", k: "Iron Ore Fe(T) %" },
    ]},
  ];

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="rounded-lg p-4" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
        <div className="flex items-center gap-2 mb-1">
          <Layers className="w-5 h-5" style={{ color: C.gas500 }} />
          <h2 className="text-lg font-semibold font-ui">Raw Material Intelligence</h2>
          <span className="ml-auto text-[11px] font-ui" style={{ color: C.txtTer }}>70% of furnace variability comes from input quality</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
        {matGroups.map(g => {
          const I = g.icon;
          return (
            <div key={g.name} className="rounded-lg p-4" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
              <div className="flex items-center gap-2 mb-3">
                <I className="w-4 h-4" style={{ color: g.color }} />
                <span className="text-[14px] font-medium font-ui">{g.name}</span>
              </div>
              <div className="space-y-2">
                {g.items.map(it => {
                  const ok = inR(it.v, it.k);
                  return (
                    <div key={it.l} className="flex items-center justify-between">
                      <span className="text-[11px] font-ui" style={{ color: C.txtSec }}>{it.l}</span>
                      <span className="text-[13px] font-data" style={{ color: ok ? C.txtPri : C.mol500 }}>
                        {it.v.toFixed(2)} {it.u}<Dot ok={ok} />
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-lg p-4" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
          <h3 className="text-[12px] font-semibold font-ui mb-2" style={{ color: C.txtSec }}>Coke M40 — Strongest Production Driver (r=+0.49)</h3>
          <ResponsiveContainer width="100%" height={190}>
            <ComposedChart data={hc.slice(-90)}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.bordSub} />
              <XAxis dataKey="d" tick={{ fill: C.txtTer, fontSize: 10 }} interval={14} />
              <YAxis tick={{ fill: C.txtTer, fontSize: 10 }} domain={[82, 89]} />
              <Tooltip content={<Tip />} />
              <ReferenceArea y1={gr["Coke M40"]?.p25} y2={gr["Coke M40"]?.p75} fill={C.stab500} fillOpacity={0.06} />
              <Line type="monotone" dataKey="m40" stroke={C.mol700} strokeWidth={1.5} dot={false} name="Coke M40" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-lg p-4" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
          <h3 className="text-[12px] font-semibold font-ui mb-2" style={{ color: C.txtSec }}>Sinter Fe(T) — Key Burden Quality (r=-0.36)</h3>
          <ResponsiveContainer width="100%" height={190}>
            <ComposedChart data={hc.slice(-90)}>
              <CartesianGrid strokeDasharray="3 3" stroke={C.bordSub} />
              <XAxis dataKey="d" tick={{ fill: C.txtTer, fontSize: 10 }} interval={14} />
              <YAxis tick={{ fill: C.txtTer, fontSize: 10 }} domain={[50, 55]} />
              <Tooltip content={<Tip />} />
              <ReferenceArea y1={gr["Sinter Fe(T) %"]?.p25} y2={gr["Sinter Fe(T) %"]?.p75} fill={C.stab500} fillOpacity={0.06} />
              <Line type="monotone" dataKey="sfe" stroke={C.mol500} strokeWidth={1.5} dot={false} name="Sinter Fe %" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MODULE 3 — DECISION ENGINE
   ═══════════════════════════════════════════════════════════════ */
function CtrlGroup({ title, icon: I, color, level, count, modelCount, open, toggle, children }: {
  title: string; icon: React.ElementType; color: string; level: string;
  count: number; modelCount: number; open: boolean; toggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg overflow-hidden" style={{ border: `1px solid ${C.bordSub}` }}>
      <button onClick={toggle} className="w-full flex items-center gap-2 px-3 py-2.5 text-left transition-colors"
        style={{ background: open ? C.bgTer : C.bgSec }}>
        <I className="w-3.5 h-3.5 shrink-0" style={{ color }} />
        <span className="text-[12px] font-semibold font-ui flex-1">{title}</span>
        <span className="text-[9px] font-data px-1.5 py-0.5 rounded" style={{ background: C.bgElev, color: C.txtTer }}>{level}</span>
        {modelCount > 0 && <span className="text-[9px] font-data px-1.5 py-0.5 rounded" style={{ background: `${C.stab500}20`, color: C.stab500 }}>{modelCount}/{count} in model</span>}
        {modelCount === 0 && <span className="text-[9px] font-data px-1.5 py-0.5 rounded" style={{ background: `${C.mol500}15`, color: C.mol500 }}>observe only</span>}
        <ChevronRight className="w-3 h-3 transition-transform" style={{ color: C.txtTer, transform: open ? "rotate(90deg)" : "rotate(0)" }} />
      </button>
      {open && <div className="px-3 py-3 space-y-3" style={{ background: C.bgSec }}>{children}</div>}
    </div>
  );
}

function ParamRow({ label, value, unit, inModel }: { label: string; value: string | number; unit: string; inModel: boolean }) {
  return (
    <div className="flex items-center justify-between text-[11px]">
      <span className="font-ui flex items-center gap-1" style={{ color: inModel ? C.txtSec : C.txtTer }}>
        {label}
        {inModel && <span className="w-1 h-1 rounded-full" style={{ background: C.stab500 }} />}
      </span>
      <span className="font-data" style={{ color: inModel ? C.txtPri : C.txtTer }}>{value} <span style={{ color: C.txtTer }}>{unit}</span></span>
    </div>
  );
}

function Engine({ st, ctrl, setCtrl, pred, opt, runSim, busy, gld }: {
  st: Status; ctrl: PredictReq; setCtrl: (p: PredictReq) => void;
  pred: PredictRes | null; opt: OptimizeRes | null; runSim: () => void; busy: boolean; gld: Golden;
}) {
  const up = (k: string, v: number) => setCtrl({ ...ctrl, [k]: v });
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({ blast: false, burden: true, charging: false, blt: false, casting: false });
  const tog = (g: string) => setOpenGroups(p => ({ ...p, [g]: !p[g] }));

  return (
    <div className="space-y-4 animate-fade-up">
      {/* Header */}
      <div className="rounded-lg p-4" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
        <div className="flex items-center gap-2">
          <Brain className="w-5 h-5" style={{ color: C.stab500 }} />
          <h2 className="text-lg font-semibold font-ui">Decision Engine</h2>
          {busy && <span className="ml-3 flex items-center gap-1 text-[11px] font-ui" style={{ color: C.gas300 }}>
            <FlaskConical className="w-3.5 h-3.5 animate-breathe-alert" /> Simulating…
          </span>}
        </div>
        <p className="text-[11px] font-ui mt-1" style={{ color: C.txtSec }}>
          51 controllable parameters across 5 categories. Model currently uses 5 (marked with <span style={{ color: C.stab500 }}>green dot</span>). Remaining require sub-daily data ingestion.
        </p>
      </div>

      <div className="grid grid-cols-12 gap-4">
        {/* Left: Fixed RM */}
        <div className="col-span-12 lg:col-span-3 rounded-lg p-4" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
          <h3 className="text-[12px] font-semibold font-ui mb-1 flex items-center gap-1" style={{ color: C.txtSec }}><Layers className="w-3.5 h-3.5" /> Today&apos;s Inputs</h3>
          <p className="text-[9px] font-ui mb-3" style={{ color: C.txtTer }}>Read-only — upstream quality (20 features in model)</p>
          <div className="space-y-1.5 text-[11px] font-data">
            {Object.entries({ "Sinter Fe": st.raw_materials.sinter_fe, "Sinter SiO₂": st.raw_materials.sinter_sio2, "Sinter Al₂O₃": st.raw_materials.sinter_al2o3, "Coke M40": st.raw_materials.coke_m40, "Coke M10": st.raw_materials.coke_m10, "Coke CSR": st.raw_materials.coke_csr, "Pellet Fe": st.raw_materials.pellet_fe, "Iron Ore Fe": st.raw_materials.iron_ore_fe }).map(([k, v]) => (
              <div key={k} className="flex justify-between">
                <span style={{ color: C.txtSec }}>{k}</span><span>{v}</span>
              </div>
            ))}
          </div>
          {/* Model coverage note */}
          <div className="mt-4 pt-3" style={{ borderTop: `1px solid ${C.bordSub}` }}>
            <p className="text-[9px] font-ui" style={{ color: C.txtTer }}>Model trained on 30 features / 310 clean days from Master dataset. 600+ total features available across source files.</p>
          </div>
        </div>

        {/* Center: Grouped Controls (all 51) */}
        <div className="col-span-12 lg:col-span-4 space-y-2 max-h-[600px] overflow-y-auto">
          {/* Blast Parameters — 12 params, 1 in model */}
          <CtrlGroup title="Blast Parameters" icon={Wind} color={C.gas700} level="real-time" count={12} modelCount={1} open={openGroups.blast} toggle={() => tog("blast")}>
            <Slider label="Wind Volume" value={ctrl.wind_volume!} min={2400} max={3000} step={10} unit="Nm³/min" onChange={v => up("wind_volume", v)} />
            <ParamRow label="Hot Blast Temp" value="~1,190" unit="°C" inModel={false} />
            <ParamRow label="Hot Blast Pressure" value="~3.3" unit="Kg/Cm²" inModel={false} />
            <ParamRow label="O₂ ASU" value="~5,500" unit="Nm³/hr" inModel={false} />
            <ParamRow label="O₂ VPSA 1" value="~3,200" unit="Nm³/hr" inModel={false} />
            <ParamRow label="O₂ VPSA 2" value="~3,000" unit="Nm³/hr" inModel={false} />
            <ParamRow label="O₂ Enrichment" value="~7" unit="%" inModel={false} />
            <ParamRow label="Steam Line 1" value="—" unit="t/hr" inModel={false} />
            <ParamRow label="Steam Line 2" value="—" unit="t/hr" inModel={false} />
            <ParamRow label="PCI Flow" value="~38" unit="t/hr" inModel={false} />
            <ParamRow label="Moisture Injection" value="—" unit="gm/Nm³" inModel={false} />
          </CtrlGroup>

          {/* Burden Composition — 5 params, 4 in model */}
          <CtrlGroup title="Burden Composition" icon={Layers} color={C.mol500} level="shift" count={5} modelCount={4} open={openGroups.burden} toggle={() => tog("burden")}>
            <Slider label="Sinter %" value={ctrl.sinter_pct!} min={50} max={66} step={0.5} unit="%" onChange={v => up("sinter_pct", v)} />
            <Slider label="Pellet %" value={ctrl.pellet_pct!} min={19} max={43} step={0.5} unit="%" onChange={v => up("pellet_pct", v)} />
            <Slider label="Iron Ore %" value={ctrl.iron_ore_pct!} min={0} max={20} step={0.5} unit="%" onChange={v => up("iron_ore_pct", v)} />
            <Slider label="PCI Rate" value={ctrl.pci_rate!} min={100} max={215} step={1} unit="kg/thm" onChange={v => up("pci_rate", v)} />
            <ParamRow label="DriBriq %" value="—" unit="%" inModel={false} />
            <ParamRow label="Nut Coke Rate" value="~18" unit="kg/thm" inModel={false} />
          </CtrlGroup>

          {/* Charging — 13 params, 0 in model */}
          <CtrlGroup title="Charging — Hopper Weights" icon={BarChart3} color={C.slag} level="batch" count={13} modelCount={0} open={openGroups.charging} toggle={() => tog("charging")}>
            {["Coke 1", "Coke 2", "Coke 3", "Sinter 1", "Sinter 2", "Sinter 3", "Pellet 1", "Pellet 2", "Mn Ore", "Limestone", "Quartzite", "Iron Ore (Lump)", "Nut Coke"].map(l => (
              <ParamRow key={l} label={l} value="—" unit="kg" inModel={false} />
            ))}
            <p className="text-[9px] font-ui mt-1" style={{ color: C.txtTer }}>
              Charging Report has Set/Act paired rows per batch. Requires sub-daily ingestion pipeline.
            </p>
          </CtrlGroup>

          {/* BLT Distribution — 16 params, 0 in model */}
          <CtrlGroup title="BLT Distribution (Ring-by-Ring)" icon={Target} color={C.gas500} level="batch" count={16} modelCount={0} open={openGroups.blt} toggle={() => tog("blt")}>
            {["R1 (Center)", "R2", "R3", "R4", "R5", "R6", "R7", "R8", "R9", "R10", "R11 (Wall)"].map(l => (
              <ParamRow key={l} label={l} value="—" unit="" inModel={false} />
            ))}
            <ParamRow label="Discharge Type" value="—" unit="" inModel={false} />
            <ParamRow label="Charging Direction" value="Auto" unit="" inModel={false} />
            <ParamRow label="Dump Level" value="~15" unit="" inModel={false} />
            <ParamRow label="Start Angle" value="~60" unit="°" inModel={false} />
            <ParamRow label="LMG Angle" value="~37" unit="°" inModel={false} />
          </CtrlGroup>

          {/* Casting Controls — 5 params, 0 in model */}
          <CtrlGroup title="Casting Controls" icon={Thermometer} color={C.mol700} level="cast" count={5} modelCount={0} open={openGroups.casting} toggle={() => tog("casting")}>
            <ParamRow label="Cast House" value="—" unit="" inModel={false} />
            <ParamRow label="Drill Bit Size" value="~50" unit="mm" inModel={false} />
            <ParamRow label="Tap Hole Length" value="~2.5" unit="m" inModel={false} />
            <ParamRow label="Clay Ratio" value="~1.0" unit="" inModel={false} />
            <ParamRow label="Charge Rate" value="~8" unit="chg/hr" inModel={false} />
          </CtrlGroup>

          {/* Action buttons */}
          <div className="flex gap-2 pt-2">
            <button onClick={runSim} className="flex-1 py-2 rounded-md text-[13px] font-ui font-medium text-white transition-colors"
              style={{ background: C.gas900 }}>Predict</button>
            {opt && <button onClick={() => setCtrl({ ...ctrl, iron_ore_pct: opt.optimal.iron_ore_pct, sinter_pct: opt.optimal.sinter_pct, pellet_pct: opt.optimal.pellet_pct, wind_volume: opt.optimal.wind_volume, pci_rate: opt.optimal.pci_rate })}
              className="flex-1 py-2 rounded-md text-[13px] font-ui font-medium transition-colors"
              style={{ background: `${C.stab500}20`, color: C.stab500, border: `1px solid ${C.stab500}40` }}>Apply Optimal</button>}
          </div>
        </div>

        {/* Right: Results */}
        <div className="col-span-12 lg:col-span-5 space-y-3">
          {pred && (
            <div className="rounded-lg p-4" style={{ background: busy ? `linear-gradient(135deg,#0A0E14,${C.bgSec})` : C.bgSec, border: `1px solid ${busy ? C.gas300 + "30" : C.bordSub}` }}>
              <h3 className="text-[12px] font-semibold font-ui mb-3 flex items-center gap-1" style={{ color: C.txtSec }}>
                <Target className="w-3.5 h-3.5" /> Predicted Outcomes
              </h3>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="rounded-md p-3" style={{ background: C.bgTer }}>
                  <span className="text-[10px] font-ui block mb-0.5" style={{ color: C.txtTer }}>Production</span>
                  <span className="text-[20px] font-data font-bold" style={{ color: C.mol500 }}>{pred.production.toLocaleString()}</span>
                  <span className="text-[10px] font-data ml-1" style={{ color: C.txtTer }}>MT/day</span>
                  <span className="text-[9px] font-data block" style={{ color: C.txtTer }}>±{pred.confidence.production_ci} (95% CI)</span>
                </div>
                <div className="rounded-md p-3" style={{ background: C.bgTer }}>
                  <span className="text-[10px] font-ui block mb-0.5" style={{ color: C.txtTer }}>Fuel Rate</span>
                  <span className="text-[20px] font-data font-bold" style={{ color: C.gas500 }}>{pred.fuel_rate.toFixed(1)}</span>
                  <span className="text-[10px] font-data ml-1" style={{ color: C.txtTer }}>kg/thm</span>
                  <span className="text-[9px] font-data block" style={{ color: C.txtTer }}>Coke: {pred.coke_rate.toFixed(1)} + PCI: {pred.pci_rate}</span>
                </div>
              </div>
              <div className="rounded-md p-3" style={{ background: pred.pnl_vs_avg >= 0 ? `${C.stab500}0A` : `${C.mol900}0A`, border: `1px solid ${pred.pnl_vs_avg >= 0 ? C.stab500 : C.mol900}20` }}>
                <div className="flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5" style={{ color: C.txtSec }} />
                  <span className="text-[12px] font-ui">EBITDA Impact vs Average</span>
                </div>
                <span className="text-[24px] font-data font-bold block mt-0.5" style={{ color: pred.pnl_vs_avg >= 0 ? C.stab500 : C.mol700 }}>
                  {pred.pnl_vs_avg >= 0 ? "+" : ""}{fmt(pred.pnl_vs_avg)}/day
                </span>
                <span className="text-[10px] font-data" style={{ color: C.txtTer }}>≈ {pred.pnl_vs_avg >= 0 ? "+" : ""}{fmt(pred.pnl_vs_avg * 365)} /year</span>
              </div>
            </div>
          )}

          {opt && (
            <div className="rounded-lg p-4" style={{ background: C.bgSec, borderLeft: `3px solid ${C.gas700}`, border: `1px solid ${C.gas700}30` }}>
              <div className="flex items-center gap-1.5 mb-2">
                <Zap className="w-4 h-4" style={{ color: C.gas700 }} />
                <span className="text-[10px] font-ui uppercase tracking-wider font-semibold" style={{ color: C.gas700 }}>Recommendation</span>
              </div>
              <p className="text-[13px] font-ui mb-3">Optimize burden mix &amp; PCI for current raw material quality</p>
              <div className="grid grid-cols-3 gap-2 mb-3">
                {[
                  { l: "Production", v: `+${Math.round(opt.predicted.production - st.production)} MT` },
                  { l: "Fuel Rate", v: `${(opt.predicted.fuel_rate - st.fuel_rate).toFixed(1)} kg/thm` },
                  { l: "Savings", v: `${fmt(opt.savings_vs_current_lakhs)}/day` },
                ].map(c => (
                  <div key={c.l} className="rounded-md px-2 py-1.5 text-center" style={{ background: C.bgTer }}>
                    <span className="text-[9px] font-ui block" style={{ color: C.txtTer }}>{c.l}</span>
                    <span className="text-[12px] font-data" style={{ color: C.stab500 }}>{c.v}</span>
                  </div>
                ))}
              </div>
              <div className="text-[10px] font-data space-y-0.5" style={{ color: C.txtSec }}>
                <p>Optimal: S {opt.optimal.sinter_pct}% | P {opt.optimal.pellet_pct}% | I {opt.optimal.iron_ore_pct}%</p>
                <p>Wind {opt.optimal.wind_volume} | PCI {opt.optimal.pci_rate} kg/thm</p>
                <p style={{ color: C.txtTer }}>Annual potential: {fmt(opt.savings_annual_cr * 100)}</p>
              </div>
            </div>
          )}

          {/* Model transparency */}
          <div className="rounded-lg p-3" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
            <div className="flex items-center gap-1.5 mb-2">
              <AlertCircle className="w-3.5 h-3.5" style={{ color: C.txtTer }} />
              <span className="text-[10px] font-ui font-semibold" style={{ color: C.txtTer }}>Model Coverage</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div><span className="text-[14px] font-data font-bold" style={{ color: C.gas500 }}>5</span><span className="text-[9px] font-ui block" style={{ color: C.txtTer }}>of 51 controls</span></div>
              <div><span className="text-[14px] font-data font-bold" style={{ color: C.gas500 }}>30</span><span className="text-[9px] font-ui block" style={{ color: C.txtTer }}>of 600+ features</span></div>
              <div><span className="text-[14px] font-data font-bold" style={{ color: C.mol500 }}>310</span><span className="text-[9px] font-ui block" style={{ color: C.txtTer }}>training days</span></div>
            </div>
            <p className="text-[9px] font-ui mt-2" style={{ color: C.txtTer }}>
              Batch-level controls (charging, BLT) and real-time FTDM params require sub-daily data ingestion not yet built.
              CV R² is negative — model generalizes poorly. Treat predictions as directional, not precise.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MODULE 4 — HEARTH HEALTH
   ═══════════════════════════════════════════════════════════════ */
function Hearth() {
  const grid = [[420,385,350,340,350,385,420],[390,310,280,270,280,310,390],[365,285,240,230,245,290,365],[370,290,250,235,250,295,370],[395,320,285,275,290,320,395],[430,395,360,345,355,390,425]];
  function tc(t: number) { return t < 250 ? C.gas900 : t < 300 ? C.gas700 : t < 350 ? C.stab500 : t < 400 ? C.mol500 : t < 450 ? C.mol700 : C.mol900; }

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="rounded-lg p-4" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
        <div className="flex items-center gap-2"><Shield className="w-5 h-5" style={{ color: C.mol700 }} /><h2 className="text-lg font-semibold font-ui">Hearth Health Monitor</h2></div>
        <p className="text-[11px] font-ui mt-1" style={{ color: C.txtSec }}>Hearth refractory is the most critical safety parameter. 1150°C isotherm position → remaining lining.</p>
      </div>
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 lg:col-span-7 rounded-lg p-4" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
          <h3 className="text-[12px] font-semibold font-ui mb-3 flex items-center gap-1" style={{ color: C.txtSec }}><Thermometer className="w-3.5 h-3.5" /> Hearth Bottom Temperature Map (°C)</h3>
          <div className="flex justify-center">
            <div className="inline-grid gap-1" style={{ gridTemplateColumns: "repeat(7,1fr)" }}>
              {grid.flat().map((t, i) => (
                <div key={i} className="w-14 h-11 rounded flex items-center justify-center text-[11px] font-data font-medium transition-colors"
                  style={{ background: tc(t) + "25", color: tc(t), border: `1px solid ${tc(t)}35` }}>{t}</div>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-center gap-1 mt-3">
            <span className="text-[9px] font-data" style={{ color: C.txtTer }}>200°C</span>
            {[C.gas900, C.gas700, C.stab500, C.mol500, C.mol700, C.mol900].map(c => <div key={c} className="w-5 h-1.5 rounded-sm" style={{ background: c }} />)}
            <span className="text-[9px] font-data" style={{ color: C.txtTer }}>500°C+</span>
          </div>
        </div>
        <div className="col-span-12 lg:col-span-5 space-y-3">
          <div className="rounded-lg p-4" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
            <h3 className="text-[12px] font-semibold font-ui mb-3" style={{ color: C.txtSec }}>Campaign Status</h3>
            <div className="grid grid-cols-2 gap-3">
              {[["Campaign Start", "Jan 2020", C.txtPri], ["Est. Life", "12-15 yrs", C.txtPri], ["Current Age", "5.0 yrs", C.mol500], ["Remaining", "7-10 yrs", C.stab500]].map(([l, v, c]) => (
                <div key={l as string}><span className="text-[10px] font-ui block" style={{ color: C.txtTer }}>{l as string}</span><span className="text-[13px] font-data" style={{ color: c as string }}>{v as string}</span></div>
              ))}
            </div>
            <div className="mt-3">
              <div className="flex justify-between text-[10px] font-ui mb-1" style={{ color: C.txtTer }}><span>Campaign progress</span><span>~38%</span></div>
              <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ background: C.bgTer }}>
                <div className="h-full rounded-full" style={{ width: "38%", background: `linear-gradient(to right, ${C.stab500}, ${C.mol500})` }} />
              </div>
            </div>
          </div>
          <div className="rounded-lg p-4" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
            <h3 className="text-[12px] font-semibold font-ui mb-2" style={{ color: C.txtSec }}>Thermal Summary</h3>
            <div className="space-y-1.5 text-[11px] font-data">
              {[["Max bottom", "430°C", "Zone A1 (NW)", C.mol500], ["Min bottom", "230°C", "Center", C.gas500], ["Circ. ΔT", "200°C", "⚠ Above 100°C", C.mol500], ["Wear trend", "Stable", "No acceleration", C.stab500]].map(([l, v, d, c]) => (
                <div key={l as string} className="flex items-center justify-between">
                  <span style={{ color: C.txtSec }}>{l as string}</span>
                  <span style={{ color: c as string }}>{v as string}</span>
                  <span className="text-[9px]" style={{ color: C.txtTer }}>{d as string}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MODULE 5 — OPERATIONS
   ═══════════════════════════════════════════════════════════════ */
function Ops({ hc, pnlH, corr, gld }: { hc: Array<Record<string, number | string>>; pnlH: PnlRec[]; corr: Correlation[]; gld: Golden }) {
  const pcd = pnlH.slice(-60).map(r => ({ d: r.date.slice(5), ebitda: r.ebitda_lakhs }));
  const topC = [...corr].filter(c => c.classification === "Leading").sort((a, b) => Math.abs(b.pearson_r) - Math.abs(a.pearson_r)).slice(0, 12);

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="rounded-lg p-4" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
        <div className="flex items-center gap-2"><ClipboardList className="w-5 h-5" style={{ color: C.gas700 }} /><h2 className="text-lg font-semibold font-ui">Operations &amp; Reporting</h2></div>
      </div>

      <div className="rounded-lg p-4" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
        <h3 className="text-[12px] font-semibold font-ui mb-2" style={{ color: C.txtSec }}>Daily EBITDA — 60 Days (₹ Lakhs)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={pcd}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.bordSub} />
            <XAxis dataKey="d" tick={{ fill: C.txtTer, fontSize: 10 }} interval={9} />
            <YAxis tick={{ fill: C.txtTer, fontSize: 10 }} />
            <Tooltip content={<Tip />} />
            <Bar dataKey="ebitda" name="EBITDA (₹L)" fill={C.stab500} fillOpacity={0.6} radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="rounded-lg p-4" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
        <h3 className="text-[12px] font-semibold font-ui mb-3" style={{ color: C.txtSec }}>Input → Production Correlations (Leading Indicators)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-1.5">
          {topC.map(c => {
            const w = Math.abs(c.pearson_r) * 100; const pos = c.pearson_r > 0;
            return (
              <div key={c.parameter} className="flex items-center gap-2 rounded-md px-3 py-2" style={{ background: C.bgTer }}>
                <div className="w-20 shrink-0">
                  <span className="text-[11px] font-ui block truncate" style={{ color: C.txtSec }}>{c.parameter}</span>
                  <span className="text-[9px] font-ui" style={{ color: C.txtTer }}>{c.category}</span>
                </div>
                <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: C.bgPri }}>
                  <div className="h-full rounded-full" style={{ width: `${w}%`, background: pos ? C.stab500 : C.mol900, opacity: 0.6 }} />
                </div>
                <span className="text-[11px] font-data w-10 text-right" style={{ color: pos ? C.stab500 : C.mol700 }}>
                  {c.pearson_r > 0 ? "+" : ""}{c.pearson_r.toFixed(2)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-lg p-4" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
        <h3 className="text-[12px] font-semibold font-ui mb-2" style={{ color: C.txtSec }}>Operating Regime — Production vs Fuel Rate (90 days)</h3>
        <ResponsiveContainer width="100%" height={230}>
          <ComposedChart data={hc.slice(-90)}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.bordSub} />
            <XAxis dataKey="prod" type="number" tick={{ fill: C.txtTer, fontSize: 10 }} domain={[2800, 5000]} label={{ value: "Production (MT/day)", fill: C.txtTer, fontSize: 9, position: "bottom" }} />
            <YAxis dataKey="fr" type="number" tick={{ fill: C.txtTer, fontSize: 10 }} domain={[530, 640]} label={{ value: "Fuel Rate", fill: C.txtTer, fontSize: 9, angle: -90, position: "left" }} />
            <Tooltip content={<Tip />} />
            <ReferenceArea x1={gld.ranges["Production (MT/day)"]?.p25} x2={gld.ranges["Production (MT/day)"]?.p75} y1={gld.ranges["Fuel Rate (kg/thm)"]?.p25} y2={gld.ranges["Fuel Rate (kg/thm)"]?.p75} fill={C.stab500} fillOpacity={0.07} stroke={C.stab500} strokeDasharray="4 4" strokeOpacity={0.25} />
            <Scatter dataKey="fr" fill={C.mol500} fillOpacity={0.5} r={3} name="Operating Days" />
          </ComposedChart>
        </ResponsiveContainer>
        <p className="text-[9px] font-ui mt-1 text-center" style={{ color: C.txtTer }}>Green zone = Golden Batch window (top 10% days)</p>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MODULE 6 — CARBON TRACKER
   ═══════════════════════════════════════════════════════════════ */
function Carbon({ data }: { data: CarbonRec[] }) {
  const cd = data.slice(-90).map(r => ({ d: r.date.slice(5), co2: r.co2_per_thm, ck: r.co2_from_coke_mt, pc: r.co2_from_pci_mt, tot: r.co2_total_mt }));
  const avg = data.length ? data.reduce((s, r) => s + r.co2_per_thm, 0) / data.length : 0;
  const last = data.length ? data[data.length - 1] : null;
  const totY = data.reduce((s, r) => s + r.co2_total_mt, 0);

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="rounded-lg p-4" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
        <div className="flex items-center gap-2"><Leaf className="w-5 h-5" style={{ color: C.carb500 }} /><h2 className="text-lg font-semibold font-ui">Carbon &amp; Emissions Tracker</h2></div>
        <p className="text-[11px] font-ui mt-1" style={{ color: C.txtSec }}>BF route emits ~1.8-2.2 t CO₂/thm. Fuel mix optimization reduces both cost and carbon.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <KPI label="CO₂ Intensity" value={last?.co2_per_thm.toFixed(3) || "—"} unit="t/thm" icon={Leaf} accent={C.carb500} better="low" actual={last?.co2_per_thm} avg={avg} />
        <KPI label="Daily CO₂" value={last?.co2_total_mt.toFixed(0) || "—"} unit="MT" icon={Leaf} accent={C.carb500} />
        <KPI label="From Coke" value={last?.co2_from_coke_mt.toFixed(0) || "—"} unit="MT" icon={Flame} accent={C.mol700} />
        <KPI label="From PCI" value={last?.co2_from_pci_mt.toFixed(0) || "—"} unit="MT" icon={Wind} accent={C.gas700} />
      </div>

      <div className="rounded-lg p-4" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
        <h3 className="text-[12px] font-semibold font-ui mb-2" style={{ color: C.txtSec }}>CO₂ Intensity Trend (t CO₂ / thm)</h3>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={cd}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.bordSub} />
            <XAxis dataKey="d" tick={{ fill: C.txtTer, fontSize: 10 }} interval={14} />
            <YAxis tick={{ fill: C.txtTer, fontSize: 10 }} domain={[1.4, 2.6]} />
            <Tooltip content={<Tip />} />
            <Area type="monotone" dataKey="co2" stroke={C.carb500} fill={C.carb500} fillOpacity={0.08} strokeWidth={1.5} dot={false} name="CO₂ (t/thm)" />
            <ReferenceLine y={avg} stroke={C.carb300} strokeDasharray="4 3" strokeWidth={1} />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="rounded-lg p-4" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
        <h3 className="text-[12px] font-semibold font-ui mb-2" style={{ color: C.txtSec }}>Source Breakdown — 90 Days</h3>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={cd}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.bordSub} />
            <XAxis dataKey="d" tick={{ fill: C.txtTer, fontSize: 10 }} interval={14} />
            <YAxis tick={{ fill: C.txtTer, fontSize: 10 }} />
            <Tooltip content={<Tip />} />
            <Bar dataKey="ck" stackId="a" name="From Coke (MT)" fill={C.mol700} fillOpacity={0.55} />
            <Bar dataKey="pc" stackId="a" name="From PCI (MT)" fill={C.gas700} fillOpacity={0.55} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="rounded-lg p-4" style={{ background: C.bgSec, border: `1px solid ${C.bordSub}` }}>
        <h3 className="text-[12px] font-semibold font-ui mb-3" style={{ color: C.txtSec }}>Annual Carbon Ledger (2025)</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          {[
            ["Total CO₂", `${(totY / 1000).toFixed(1)}K`, "MT", C.carb500],
            ["Avg Intensity", avg.toFixed(3), "t/thm", C.carb300],
            ["Coke Share", "~72%", "of total", C.mol700],
            ["PCI Share", "~28%", "of total", C.gas700],
          ].map(([l, v, u, c]) => (
            <div key={l as string}>
              <span className="text-[10px] font-ui block" style={{ color: C.txtTer }}>{l as string}</span>
              <span className="text-[20px] font-data font-bold" style={{ color: c as string }}>{v as string}</span>
              <span className="text-[10px] font-data block" style={{ color: C.txtTer }}>{u as string}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
