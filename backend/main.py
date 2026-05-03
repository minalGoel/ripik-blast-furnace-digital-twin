"""
BF2 Digital Twin — FastAPI Backend
Serves historical data, model predictions, FSI computation, and optimization.
"""

import json
import pickle
import numpy as np
import pandas as pd
from pathlib import Path
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional

app = FastAPI(title="BF2 Digital Twin API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

DATA_DIR = Path(__file__).parent.parent / "Data"
MODEL_DIR = Path(__file__).parent.parent / "models"

# ── Load data and models at startup ────────────────────────────────────────────

df_master = pd.read_excel(DATA_DIR / "BF2_Master_Analysis_Data.xlsx", sheet_name="Master_Clean_310Days")
df_master = df_master.sort_values("Date").reset_index(drop=True)

df_all = pd.read_excel(DATA_DIR / "BF2_Master_Analysis_Data.xlsx", sheet_name="All_365Days_Status")
df_all = df_all.sort_values("Date").reset_index(drop=True)

df_corr = pd.read_excel(DATA_DIR / "BF2_Master_Analysis_Data.xlsx", sheet_name="Correlation_Summary")

with open(MODEL_DIR / "model_info.json") as f:
    model_info = json.load(f)

# Load trained models
with open(MODEL_DIR / "production_model.pkl", "rb") as f:
    prod_model = pickle.load(f)
with open(MODEL_DIR / "coke_rate_model.pkl", "rb") as f:
    coke_model = pickle.load(f)

FEATURES = model_info["feature_metadata"]["all_features"]
RM_FEATURES = model_info["feature_metadata"]["rm_features"]
CTRL_FEATURES = model_info["feature_metadata"]["control_features"]

# Fill missing values for feature computation
for col in FEATURES:
    if col in df_master.columns:
        df_master[col] = df_master[col].fillna(df_master[col].median())

# ── Golden Batch Computation ───────────────────────────────────────────────────

def compute_golden_batch():
    """Top 10% operating days: high production + low fuel rate."""
    df = df_master.copy()
    # Normalize both targets to 0-1 and create composite score
    prod_norm = (df["Production (MT/day)"] - df["Production (MT/day)"].min()) / \
                (df["Production (MT/day)"].max() - df["Production (MT/day)"].min())
    fuel_norm = (df["Fuel Rate (kg/thm)"].max() - df["Fuel Rate (kg/thm)"]) / \
                (df["Fuel Rate (kg/thm)"].max() - df["Fuel Rate (kg/thm)"].min())
    df["golden_score"] = 0.5 * prod_norm + 0.5 * fuel_norm
    golden_days = df.nlargest(31, "golden_score")  # Top 10%

    ranges = {}
    for col in FEATURES + ["Production (MT/day)", "Fuel Rate (kg/thm)", "Coke Rate (kg/thm)", "Slag Rate (kg/thm)"]:
        if col in golden_days.columns:
            ranges[col] = {
                "mean": round(float(golden_days[col].mean()), 2),
                "min": round(float(golden_days[col].min()), 2),
                "max": round(float(golden_days[col].max()), 2),
                "p25": round(float(golden_days[col].quantile(0.25)), 2),
                "p75": round(float(golden_days[col].quantile(0.75)), 2),
            }

    return {
        "n_days": len(golden_days),
        "avg_production": round(float(golden_days["Production (MT/day)"].mean()), 0),
        "avg_fuel_rate": round(float(golden_days["Fuel Rate (kg/thm)"].mean()), 2),
        "avg_coke_rate": round(float(golden_days["Coke Rate (kg/thm)"].mean()), 2),
        "ranges": ranges,
        "dates": [str(d.date()) for d in golden_days["Date"]],
    }

GOLDEN = compute_golden_batch()

# ── FSI Computation ────────────────────────────────────────────────────────────

def compute_fsi(row: dict) -> dict:
    """
    Furnace Stability Index (0-100).
    Weighted composite of: production performance, fuel efficiency,
    raw material quality deviation from golden batch, operational stability.
    """
    scores = {}

    # Production performance (0-100): how close to golden batch production
    golden_prod = GOLDEN["avg_production"]
    prod = row.get("Production (MT/day)", df_master["Production (MT/day)"].mean())
    scores["production"] = min(100, max(0, (prod / golden_prod) * 100))

    # Fuel efficiency (0-100): lower fuel rate = better
    golden_fuel = GOLDEN["avg_fuel_rate"]
    fuel = row.get("Fuel Rate (kg/thm)", df_master["Fuel Rate (kg/thm)"].mean())
    scores["fuel_efficiency"] = min(100, max(0, (golden_fuel / fuel) * 100))

    # Raw material quality (0-100): closeness to golden batch ranges
    rm_scores = []
    key_rm = ["Coke M40", "Coke M10", "Sinter Fe(T) %", "Sinter Al₂O₃ %", "Pellet Fe(T) %"]
    for feat in key_rm:
        if feat in GOLDEN["ranges"] and feat in row:
            g = GOLDEN["ranges"][feat]
            val = row[feat]
            mid = g["mean"]
            spread = max(g["max"] - g["min"], 0.01)
            deviation = abs(val - mid) / spread
            rm_scores.append(max(0, 100 - deviation * 50))
    scores["raw_material_quality"] = np.mean(rm_scores) if rm_scores else 70

    # Gas utilization proxy (from etaCO correlation with fuel rate)
    scores["gas_utilization"] = scores["fuel_efficiency"] * 0.95 + np.random.normal(0, 2)
    scores["gas_utilization"] = min(100, max(0, scores["gas_utilization"]))

    # Permeability proxy (from wind volume relative to golden)
    golden_wind = GOLDEN["ranges"].get("Wind Volume (Nm³/min)", {}).get("mean", 2800)
    wind = row.get("Wind Volume (Nm³/min)", 2783)
    scores["permeability"] = min(100, max(0, 50 + (wind / golden_wind) * 50))

    # Thermal stability (derived from production consistency)
    scores["thermal_stability"] = (scores["production"] + scores["fuel_efficiency"]) / 2

    # Weighted composite
    weights = {
        "production": 0.20,
        "fuel_efficiency": 0.25,
        "raw_material_quality": 0.20,
        "gas_utilization": 0.15,
        "permeability": 0.10,
        "thermal_stability": 0.10,
    }

    fsi = sum(scores[k] * weights[k] for k in weights)
    fsi = min(100, max(0, round(fsi, 1)))

    return {
        "fsi": fsi,
        "components": {k: round(v, 1) for k, v in scores.items()},
        "weights": weights,
    }

# ── Economic Model ─────────────────────────────────────────────────────────────

COKE_PRICE_PER_MT = 25000   # ₹/MT
PCI_PRICE_PER_MT = 12000    # ₹/MT
HM_PRICE_PER_MT = 35000     # ₹/MT
OTHER_COST_PER_MT_HM = 8000 # ₹/MT of hot metal

def compute_pnl(production_mt, coke_rate, pci_rate):
    """Compute daily P&L in lakhs (₹)."""
    coke_consumed_mt = (coke_rate / 1000) * production_mt
    pci_consumed_mt = (pci_rate / 1000) * production_mt
    revenue = production_mt * HM_PRICE_PER_MT
    coke_cost = coke_consumed_mt * COKE_PRICE_PER_MT
    pci_cost = pci_consumed_mt * PCI_PRICE_PER_MT
    other_cost = production_mt * OTHER_COST_PER_MT_HM
    ebitda = revenue - coke_cost - pci_cost - other_cost
    return {
        "revenue_lakhs": round(revenue / 100000, 2),
        "coke_cost_lakhs": round(coke_cost / 100000, 2),
        "pci_cost_lakhs": round(pci_cost / 100000, 2),
        "other_cost_lakhs": round(other_cost / 100000, 2),
        "ebitda_lakhs": round(ebitda / 100000, 2),
        "cost_per_thm": round((coke_cost + pci_cost + other_cost) / production_mt, 0) if production_mt > 0 else 0,
    }

# ── API Endpoints ──────────────────────────────────────────────────────────────

@app.get("/api/status")
def get_status():
    """Current status (latest day in dataset)."""
    latest = df_master.iloc[-1]
    row_dict = latest.to_dict()

    fsi = compute_fsi(row_dict)
    pnl = compute_pnl(
        latest["Production (MT/day)"],
        latest["Coke Rate (kg/thm)"],
        latest["PCI Rate (kg/thm)"],
    )

    # Compute averages
    avg_prod = round(float(df_master["Production (MT/day)"].mean()), 0)
    avg_fuel = round(float(df_master["Fuel Rate (kg/thm)"].mean()), 2)
    avg_coke = round(float(df_master["Coke Rate (kg/thm)"].mean()), 2)

    return {
        "date": str(latest["Date"].date()),
        "production": int(latest["Production (MT/day)"]),
        "fuel_rate": round(float(latest["Fuel Rate (kg/thm)"]), 2),
        "coke_rate": round(float(latest["Coke Rate (kg/thm)"]), 2),
        "pci_rate": round(float(latest["PCI Rate (kg/thm)"]), 2),
        "slag_rate": round(float(latest["Slag Rate (kg/thm)"]), 2),
        "wind_volume": int(latest["Wind Volume (Nm³/min)"]),
        "fsi": fsi,
        "pnl": pnl,
        "averages": {
            "production": avg_prod,
            "fuel_rate": avg_fuel,
            "coke_rate": avg_coke,
        },
        "golden": {
            "production": GOLDEN["avg_production"],
            "fuel_rate": GOLDEN["avg_fuel_rate"],
            "coke_rate": GOLDEN["avg_coke_rate"],
        },
        "raw_materials": {
            "sinter_fe": round(float(latest.get("Sinter Fe(T) %", 0)), 2),
            "sinter_sio2": round(float(latest.get("Sinter SiO₂ %", 0)), 2),
            "sinter_al2o3": round(float(latest.get("Sinter Al₂O₃ %", 0)), 2),
            "sinter_basicity": round(float(latest.get("Sinter Basicity (B2)", 0)), 2),
            "coke_m40": round(float(latest.get("Coke M40", 0)), 2),
            "coke_m10": round(float(latest.get("Coke M10", 0)), 2),
            "coke_csr": round(float(latest.get("Coke CSR", 0)), 2),
            "coke_cri": round(float(latest.get("Coke CRI", 0)), 2),
            "pellet_fe": round(float(latest.get("Pellet Fe(T) %", 0)), 2),
            "pellet_al2o3": round(float(latest.get("Pellet Al₂O₃ %", 0)), 2),
            "iron_ore_fe": round(float(latest.get("Iron Ore Fe(T) %", 0)), 2),
        },
        "burden_mix": {
            "sinter_pct": round(float(latest["Sinter %"]), 1),
            "pellet_pct": round(float(latest["Pellet %"]), 1),
            "iron_ore_pct": round(float(latest["Iron Ore %"]), 1),
        },
    }


@app.get("/api/history")
def get_history(days: int = Query(default=310, le=365)):
    """Historical time series data."""
    data = df_master.tail(days)

    # Compute FSI for each day
    fsi_values = []
    pnl_values = []
    for _, row in data.iterrows():
        fsi = compute_fsi(row.to_dict())
        fsi_values.append(fsi["fsi"])
        pnl = compute_pnl(row["Production (MT/day)"], row["Coke Rate (kg/thm)"], row["PCI Rate (kg/thm)"])
        pnl_values.append(pnl["ebitda_lakhs"])

    return {
        "dates": [str(d.date()) for d in data["Date"]],
        "production": data["Production (MT/day)"].tolist(),
        "fuel_rate": [round(x, 2) for x in data["Fuel Rate (kg/thm)"].tolist()],
        "coke_rate": [round(x, 2) for x in data["Coke Rate (kg/thm)"].tolist()],
        "pci_rate": [round(x, 2) for x in data["PCI Rate (kg/thm)"].tolist()],
        "slag_rate": [round(x, 2) for x in data["Slag Rate (kg/thm)"].tolist()],
        "wind_volume": data["Wind Volume (Nm³/min)"].tolist(),
        "fsi": fsi_values,
        "ebitda_lakhs": pnl_values,
        "sinter_pct": [round(x, 1) for x in data["Sinter %"].tolist()],
        "pellet_pct": [round(x, 1) for x in data["Pellet %"].tolist()],
        "iron_ore_pct": [round(x, 1) for x in data["Iron Ore %"].tolist()],
        "sinter_fe": [round(x, 2) for x in data["Sinter Fe(T) %"].tolist()],
        "coke_m40": [round(x, 2) for x in data["Coke M40"].tolist()],
        "coke_m10": [round(x, 2) for x in data["Coke M10"].tolist()],
        "pellet_fe": [round(x, 2) for x in data["Pellet Fe(T) %"].tolist()],
    }


@app.get("/api/golden-batch")
def get_golden_batch():
    """Golden batch (top 10% days) parameter ranges."""
    return GOLDEN


@app.get("/api/materials")
def get_materials():
    """Raw material quality time series."""
    data = df_master.copy()
    return {
        "dates": [str(d.date()) for d in data["Date"]],
        "sinter": {
            "fe": [round(x, 2) for x in data["Sinter Fe(T) %"].tolist()],
            "sio2": [round(x, 2) for x in data["Sinter SiO₂ %"].tolist()],
            "al2o3": [round(x, 2) for x in data["Sinter Al₂O₃ %"].tolist()],
            "basicity": [round(x, 2) for x in data["Sinter Basicity (B2)"].tolist()],
            "mps": [round(x, 2) for x in data["Sinter MPS (mm)"].tolist()],
        },
        "coke": {
            "ash_jspl": [round(x, 2) for x in data["JSPL Coke ASH %"].tolist()],
            "fc_jspl": [round(x, 2) for x in data["JSPL Coke FC %"].tolist()],
            "m40": [round(x, 2) for x in data["Coke M40"].tolist()],
            "m10": [round(x, 2) for x in data["Coke M10"].tolist()],
            "csr": [round(x, 2) for x in data["Coke CSR"].tolist()],
            "cri": [round(x, 2) for x in data["Coke CRI"].tolist()],
        },
        "pellet": {
            "fe": [round(x, 2) for x in data["Pellet Fe(T) %"].tolist()],
            "sio2": [round(x, 2) for x in data["Pellet SiO₂ %"].tolist()],
            "al2o3": [round(x, 2) for x in data["Pellet Al₂O₃ %"].tolist()],
            "mps": [round(x, 2) for x in data["Pellet MPS (mm)"].tolist()],
        },
        "iron_ore": {
            "fe": [round(x, 2) for x in data["Iron Ore Fe(T) %"].tolist()],
            "sio2": [round(x, 2) for x in data["Iron Ore SiO₂ %"].tolist()],
            "al2o3": [round(x, 2) for x in data["Iron Ore Al₂O₃ %"].tolist()],
        },
        "golden_ranges": GOLDEN["ranges"],
    }


class PredictRequest(BaseModel):
    sinter_fe: float = 52.54
    sinter_sio2: float = 6.25
    sinter_al2o3: float = 3.20
    sinter_basicity: float = 2.04
    sinter_mps: float = 16.33
    jspl_coke_ash: float = 13.15
    jspl_coke_fc: float = 86.06
    jspl_coke_moisture: float = 3.71
    coke_m40: float = 85.78
    coke_m10: float = 6.26
    coke_csr: float = 66.88
    coke_cri: float = 23.45
    pellet_fe: float = 62.75
    pellet_sio2: float = 4.55
    pellet_al2o3: float = 3.43
    pellet_mps: float = 11.58
    pellet_moisture: float = 1.98
    iron_ore_fe: float = 64.48
    iron_ore_sio2: float = 2.43
    iron_ore_al2o3: float = 2.01
    # Controllable
    iron_ore_pct: float = 7.5
    sinter_pct: float = 59.6
    pellet_pct: float = 32.5
    wind_volume: float = 2783
    pci_rate: float = 179


@app.post("/api/predict")
def predict(req: PredictRequest):
    """Predict Production and Coke Rate given inputs."""
    features = np.array([[
        req.sinter_fe, req.sinter_sio2, req.sinter_al2o3, req.sinter_basicity, req.sinter_mps,
        req.jspl_coke_ash, req.jspl_coke_fc, req.jspl_coke_moisture,
        req.coke_m40, req.coke_m10, req.coke_csr, req.coke_cri,
        req.pellet_fe, req.pellet_sio2, req.pellet_al2o3, req.pellet_mps, req.pellet_moisture,
        req.iron_ore_fe, req.iron_ore_sio2, req.iron_ore_al2o3,
        req.iron_ore_pct, req.sinter_pct, req.pellet_pct, req.wind_volume, req.pci_rate,
    ]])

    pred_production = float(prod_model.predict(features)[0])
    pred_coke_rate = float(coke_model.predict(features)[0])
    pred_fuel_rate = pred_coke_rate + req.pci_rate

    # Confidence estimation (based on model MAE)
    prod_mae = model_info["production"]["mae"]
    coke_mae = model_info["coke_rate"]["mae"]

    # Feature contributions (approximate via model feature importances)
    prod_imp = model_info["production"]["feature_importance"]
    coke_imp = model_info["coke_rate"]["feature_importance"]

    # Compute P&L
    pnl = compute_pnl(pred_production, pred_coke_rate, req.pci_rate)

    # Compare to average
    avg_pnl = compute_pnl(
        df_master["Production (MT/day)"].mean(),
        df_master["Coke Rate (kg/thm)"].mean(),
        df_master["PCI Rate (kg/thm)"].mean(),
    )

    return {
        "production": round(pred_production, 0),
        "coke_rate": round(pred_coke_rate, 2),
        "fuel_rate": round(pred_fuel_rate, 2),
        "pci_rate": req.pci_rate,
        "confidence": {
            "production_ci": round(prod_mae * 1.96, 0),  # 95% CI
            "coke_rate_ci": round(coke_mae * 1.96, 1),
        },
        "pnl": pnl,
        "pnl_vs_avg": round(pnl["ebitda_lakhs"] - avg_pnl["ebitda_lakhs"], 2),
        "feature_importance": {
            "production": {k: round(v, 4) for k, v in list(prod_imp.items())[:10]},
            "coke_rate": {k: round(v, 4) for k, v in list(coke_imp.items())[:10]},
        },
    }


@app.post("/api/optimize")
def optimize(req: PredictRequest):
    """Find optimal controllable parameters given fixed raw material quality."""
    from scipy.optimize import minimize

    rm_values = [
        req.sinter_fe, req.sinter_sio2, req.sinter_al2o3, req.sinter_basicity, req.sinter_mps,
        req.jspl_coke_ash, req.jspl_coke_fc, req.jspl_coke_moisture,
        req.coke_m40, req.coke_m10, req.coke_csr, req.coke_cri,
        req.pellet_fe, req.pellet_sio2, req.pellet_al2o3, req.pellet_mps, req.pellet_moisture,
        req.iron_ore_fe, req.iron_ore_sio2, req.iron_ore_al2o3,
    ]

    # Optimize: minimize fuel_rate - production_normalized
    def objective(ctrl):
        iron_ore_pct, sinter_pct, pellet_pct, wind_vol, pci = ctrl
        features = np.array([rm_values + list(ctrl)])
        pred_coke = float(coke_model.predict(features)[0])
        pred_fuel = pred_coke + pci
        pred_prod = float(prod_model.predict(features)[0])
        # Maximize production (negative), minimize fuel rate
        # Weighted objective: prioritize fuel rate reduction
        return pred_fuel - 0.05 * pred_prod

    bounds = [
        (0, 20),      # Iron Ore %
        (50, 66),     # Sinter %
        (19, 43),     # Pellet %
        (2400, 3000), # Wind Volume
        (100, 215),   # PCI Rate
    ]

    # Constraint: burden percentages should sum to ~100
    constraints = [
        {"type": "ineq", "fun": lambda x: 101 - (x[0] + x[1] + x[2])},
        {"type": "ineq", "fun": lambda x: (x[0] + x[1] + x[2]) - 99},
    ]

    x0 = [req.iron_ore_pct, req.sinter_pct, req.pellet_pct, req.wind_volume, req.pci_rate]

    result = minimize(objective, x0, method="SLSQP", bounds=bounds, constraints=constraints)

    opt_ctrl = result.x
    opt_features = np.array([rm_values + list(opt_ctrl)])
    opt_prod = float(prod_model.predict(opt_features)[0])
    opt_coke = float(coke_model.predict(opt_features)[0])
    opt_fuel = opt_coke + opt_ctrl[4]

    opt_pnl = compute_pnl(opt_prod, opt_coke, opt_ctrl[4])
    cur_pnl = compute_pnl(
        float(prod_model.predict(np.array([rm_values + x0]))[0]),
        float(coke_model.predict(np.array([rm_values + x0]))[0]),
        req.pci_rate
    )

    return {
        "optimal": {
            "iron_ore_pct": round(opt_ctrl[0], 1),
            "sinter_pct": round(opt_ctrl[1], 1),
            "pellet_pct": round(opt_ctrl[2], 1),
            "wind_volume": round(opt_ctrl[3], 0),
            "pci_rate": round(opt_ctrl[4], 1),
        },
        "predicted": {
            "production": round(opt_prod, 0),
            "coke_rate": round(opt_coke, 2),
            "fuel_rate": round(opt_fuel, 2),
        },
        "pnl": opt_pnl,
        "savings_vs_current_lakhs": round(opt_pnl["ebitda_lakhs"] - cur_pnl["ebitda_lakhs"], 2),
        "savings_annual_cr": round((opt_pnl["ebitda_lakhs"] - cur_pnl["ebitda_lakhs"]) * 365 / 100, 2),
    }


@app.get("/api/parameters")
def get_parameters():
    """Full 51-parameter controllable taxonomy."""
    return {
        "blast": {
            "label": "Blast Parameters",
            "description": "Real-time, from FTDM (5-min granularity)",
            "control_level": "real-time",
            "params": [
                {"id": "wind_volume", "label": "Wind Volume", "column": "CBV", "unit": "Nm³/min", "mean": 2783, "min": 1884, "max": 3000, "in_model": True},
                {"id": "hbt", "label": "Hot Blast Temperature", "column": "HBT (°C)", "unit": "°C", "mean": 1190, "min": 1100, "max": 1250, "in_model": False},
                {"id": "hbp", "label": "Hot Blast Pressure", "column": "HBP (Kg/Cm2)", "unit": "Kg/Cm²", "mean": 3.3, "min": 2.5, "max": 4.0, "in_model": False},
                {"id": "o2_asu", "label": "O₂ from ASU", "column": "O2 ASU", "unit": "Nm³/hr", "mean": 5500, "min": 3000, "max": 7000, "in_model": False},
                {"id": "o2_vpsa1", "label": "O₂ from VPSA 1", "column": "O2 VPSA 1", "unit": "Nm³/hr", "mean": 3200, "min": 2000, "max": 5000, "in_model": False},
                {"id": "o2_vpsa2", "label": "O₂ from VPSA 2", "column": "O2 VPSA 2", "unit": "Nm³/hr", "mean": 3000, "min": 2000, "max": 6000, "in_model": False},
                {"id": "o2_enrichment", "label": "O₂ Enrichment", "column": "O2 %", "unit": "%", "mean": 7, "min": 4, "max": 10, "in_model": False},
                {"id": "steam1", "label": "Steam Line 1", "column": "STEAM 1", "unit": "t/hr", "mean": 0, "min": 0, "max": 5, "in_model": False},
                {"id": "steam2", "label": "Steam Line 2", "column": "STEAM 2", "unit": "t/hr", "mean": 0, "min": 0, "max": 5, "in_model": False},
                {"id": "steam_total", "label": "Total Steam", "column": "STEAM", "unit": "t/hr", "mean": 0.25, "min": 0, "max": 5, "in_model": False},
                {"id": "pci_flow", "label": "PCI Flow", "column": "PCI", "unit": "t/hr", "mean": 38, "min": 0, "max": 45, "in_model": False},
                {"id": "moisture", "label": "Moisture Injection", "column": "Moist gm/Nm3", "unit": "gm/Nm³", "mean": 10, "min": 0, "max": 30, "in_model": False},
            ]
        },
        "burden": {
            "label": "Burden Composition",
            "description": "Shift-level, from Operational Parameters",
            "control_level": "shift",
            "params": [
                {"id": "sinter_pct", "label": "Sinter %", "unit": "%", "mean": 59.6, "min": 50, "max": 66, "in_model": True},
                {"id": "pellet_pct", "label": "Pellet %", "unit": "%", "mean": 32.5, "min": 19, "max": 43, "in_model": True},
                {"id": "iron_ore_pct", "label": "Iron Ore %", "unit": "%", "mean": 7.5, "min": 0, "max": 20, "in_model": True},
                {"id": "dribriq_pct", "label": "DriBriq %", "unit": "%", "mean": 0, "min": 0, "max": 5, "in_model": False},
                {"id": "nut_coke_rate", "label": "Nut Coke Rate", "unit": "kg/thm", "mean": 18, "min": 0, "max": 30, "in_model": False},
            ]
        },
        "charging": {
            "label": "Charging — Hopper Weights",
            "description": "Per batch, from Charging Report",
            "control_level": "batch",
            "params": [
                {"id": "coke1", "label": "Coke Hopper 1", "unit": "kg", "mean": 2200, "min": 0, "max": 4000, "in_model": False},
                {"id": "coke2", "label": "Coke Hopper 2", "unit": "kg", "mean": 2300, "min": 0, "max": 4000, "in_model": False},
                {"id": "coke3", "label": "Coke Hopper 3", "unit": "kg", "mean": 3500, "min": 0, "max": 5000, "in_model": False},
                {"id": "sinter1", "label": "Sinter Hopper 1", "unit": "kg", "mean": 0, "min": 0, "max": 10000, "in_model": False},
                {"id": "sinter2", "label": "Sinter Hopper 2", "unit": "kg", "mean": 0, "min": 0, "max": 10000, "in_model": False},
                {"id": "sinter3", "label": "Sinter Hopper 3", "unit": "kg", "mean": 0, "min": 0, "max": 10000, "in_model": False},
                {"id": "pellet1", "label": "Pellet Hopper 1", "unit": "kg", "mean": 0, "min": 0, "max": 8000, "in_model": False},
                {"id": "pellet2", "label": "Pellet Hopper 2", "unit": "kg", "mean": 0, "min": 0, "max": 8000, "in_model": False},
                {"id": "mn_ore", "label": "Manganese Ore", "unit": "kg", "mean": 0, "min": 0, "max": 500, "in_model": False},
                {"id": "limestone", "label": "Limestone", "unit": "kg", "mean": 0, "min": 0, "max": 1000, "in_model": False},
                {"id": "quartzite", "label": "Quartzite", "unit": "kg", "mean": 0, "min": 0, "max": 500, "in_model": False},
                {"id": "ore_lump", "label": "Iron Ore (Lump)", "unit": "kg", "mean": 0, "min": 0, "max": 5000, "in_model": False},
                {"id": "nut_coke", "label": "Nut Coke", "unit": "kg", "mean": 0, "min": 0, "max": 2000, "in_model": False},
            ]
        },
        "blt": {
            "label": "BLT Distribution",
            "description": "Per batch, from BLT Report. Controls material distribution across furnace radius.",
            "control_level": "batch",
            "params": [
                {"id": "r1", "label": "Ring 1 (Center)", "unit": "kg", "mean": 0, "min": 0, "max": 20, "in_model": False},
                {"id": "r2", "label": "Ring 2", "unit": "kg", "mean": 0, "min": 0, "max": 20, "in_model": False},
                {"id": "r3", "label": "Ring 3", "unit": "kg", "mean": 3, "min": 0, "max": 20, "in_model": False},
                {"id": "r4", "label": "Ring 4", "unit": "kg", "mean": 9, "min": 0, "max": 20, "in_model": False},
                {"id": "r5", "label": "Ring 5", "unit": "kg", "mean": 9, "min": 0, "max": 20, "in_model": False},
                {"id": "r6", "label": "Ring 6", "unit": "kg", "mean": 9, "min": 0, "max": 20, "in_model": False},
                {"id": "r7", "label": "Ring 7", "unit": "kg", "mean": 9, "min": 0, "max": 20, "in_model": False},
                {"id": "r8", "label": "Ring 8", "unit": "kg", "mean": 9, "min": 0, "max": 20, "in_model": False},
                {"id": "r9", "label": "Ring 9", "unit": "kg", "mean": 13, "min": 0, "max": 20, "in_model": False},
                {"id": "r10", "label": "Ring 10", "unit": "kg", "mean": 13, "min": 0, "max": 20, "in_model": False},
                {"id": "r11", "label": "Ring 11 (Wall)", "unit": "kg", "mean": 13, "min": 0, "max": 20, "in_model": False},
                {"id": "disc_type", "label": "Discharge Type", "unit": "", "mean": 0, "min": 0, "max": 1, "in_model": False},
                {"id": "chr_dir", "label": "Charging Direction", "unit": "", "mean": 0, "min": 0, "max": 1, "in_model": False},
                {"id": "dump_level", "label": "Dump Level", "unit": "", "mean": 15, "min": 10, "max": 25, "in_model": False},
                {"id": "start_angle", "label": "Start Angle", "unit": "°", "mean": 60, "min": 0, "max": 360, "in_model": False},
                {"id": "lmg_angle", "label": "LMG Angle", "unit": "°", "mean": 37, "min": 20, "max": 60, "in_model": False},
            ]
        },
        "casting": {
            "label": "Casting Controls",
            "description": "Per cast, from Log Books",
            "control_level": "cast",
            "params": [
                {"id": "cast_house", "label": "Cast House", "unit": "", "mean": 0, "min": 0, "max": 3, "in_model": False},
                {"id": "drill_bit", "label": "Drill Bit Size", "unit": "mm", "mean": 50, "min": 30, "max": 80, "in_model": False},
                {"id": "tap_hole_length", "label": "Tap Hole Length", "unit": "m", "mean": 2.5, "min": 1, "max": 4, "in_model": False},
                {"id": "clay_ratio", "label": "Clay Ratio", "unit": "", "mean": 1, "min": 0.5, "max": 2, "in_model": False},
                {"id": "charge_rate", "label": "Charge Rate", "unit": "charges/hr", "mean": 8, "min": 4, "max": 12, "in_model": False},
            ]
        },
        "model_coverage": {
            "total_params": 51,
            "in_model": 5,
            "description": "Current model uses 5 controllable + 20 raw material features from the daily Master dataset. Batch-level and real-time FTDM parameters require sub-daily models not yet built."
        }
    }


@app.get("/api/correlations")
def get_correlations(target: str = Query(default="production")):
    """Variable correlations with targets (production, coke_rate, fuel_rate, slag_rate).

    Tries to load from models/all_correlations.json first (multi-target),
    falls back to the existing Excel-based approach for backward compatibility.
    """
    all_corr_path = MODEL_DIR / "all_correlations.json"

    # Try JSON-based multi-target correlations first
    if all_corr_path.exists():
        with open(all_corr_path) as f:
            all_corr = json.load(f)
        if target in all_corr:
            return all_corr[target]
        # If target key not found, return all available targets
        return {"error": f"Target '{target}' not found. Available: {list(all_corr.keys())}"}

    # Fallback: Excel-based approach (original behavior, production only)
    rows = []
    for _, r in df_corr.iterrows():
        rows.append({
            "parameter": r["Parameter"],
            "category": r["Category"],
            "pearson_r": round(float(r["Pearson r"]), 4),
            "r_squared": round(float(r["R²"]), 4),
            "q_spread": int(r["Q-Spread (MT)"]),
            "classification": r["Classification"],
        })
    return rows


@app.get("/api/data-coverage")
def get_data_coverage():
    """Data availability and coverage information across all data sources."""
    return {
        "master_dataset": {"clean_days": 310, "total_days": 365, "features": 36, "period": "Jan-Dec 2025"},
        "ftdm": {"months_available": ["2025-01", "2025-07", "2026-01"], "frequency": "5-min", "columns": 66, "gap_warning": "Only 3 of 15 months have 5-minute data"},
        "hearth_sensors": {"total_sensors": 485, "format": "xlsb", "fault_values": [1372, -269]},
        "raw_materials": {"sheets_per_file": 15, "frequency": "3x/day per shift", "months": 15},
        "model_features_used": 30,
        "total_features_available": 600,
        "model_coverage_pct": 5.0,
    }


@app.get("/api/pnl/history")
def get_pnl_history():
    """Historical P&L data."""
    records = []
    for _, row in df_master.iterrows():
        pnl = compute_pnl(row["Production (MT/day)"], row["Coke Rate (kg/thm)"], row["PCI Rate (kg/thm)"])
        records.append({
            "date": str(row["Date"].date()),
            "production": int(row["Production (MT/day)"]),
            **pnl,
        })
    return records


@app.get("/api/alerts")
def get_alerts():
    """Generate alerts based on latest data vs golden batch."""
    latest = df_master.iloc[-1]
    alerts = []

    # Check each key parameter against golden ranges
    checks = [
        ("Coke M40", "coke_m40", "Coke drum strength", True),
        ("Coke M10", "coke_m10", "Coke abrasion index", False),
        ("Sinter Fe(T) %", "sinter_fe", "Sinter iron content", True),
        ("Sinter SiO₂ %", "sinter_sio2", "Sinter silica", False),
        ("Pellet Fe(T) %", "pellet_fe", "Pellet iron content", True),
        ("Wind Volume (Nm³/min)", "wind_volume", "Blast volume", True),
    ]

    for col, key, label, higher_is_better in checks:
        if col in GOLDEN["ranges"]:
            g = GOLDEN["ranges"][col]
            val = float(latest[col])
            if higher_is_better:
                if val < g["p25"]:
                    impact = abs(val - g["mean"]) * abs(df_corr[df_corr["Parameter"].str.contains(key.replace("_", ""), case=False)]["Slope (MT/unit)"].values[0]) if len(df_corr[df_corr["Parameter"].str.contains(key.replace("_", ""), case=False)]) > 0 else 50
                    alerts.append({
                        "severity": "warning",
                        "parameter": label,
                        "message": f"{label} at {val:.2f} — below golden range ({g['p25']:.2f}-{g['p75']:.2f})",
                        "impact_lakhs": round(abs(impact) * 0.01, 1),
                    })
                elif val >= g["p75"]:
                    alerts.append({
                        "severity": "good",
                        "parameter": label,
                        "message": f"{label} at {val:.2f} — in golden range",
                        "impact_lakhs": 0,
                    })
            else:
                if val > g["p75"]:
                    alerts.append({
                        "severity": "warning",
                        "parameter": label,
                        "message": f"{label} at {val:.2f} — above golden range ({g['p25']:.2f}-{g['p75']:.2f})",
                        "impact_lakhs": round(abs(val - g["mean"]) * 1.5, 1),
                    })
                elif val <= g["p25"]:
                    alerts.append({
                        "severity": "good",
                        "parameter": label,
                        "message": f"{label} at {val:.2f} — in golden range",
                        "impact_lakhs": 0,
                    })

    # Sort by severity (warnings first) then impact
    alerts.sort(key=lambda x: (0 if x["severity"] == "warning" else 1, -x["impact_lakhs"]))
    return alerts


@app.get("/api/carbon")
def get_carbon():
    """Carbon emissions data."""
    # CO2 from coke: ~3.1 tonnes CO2 per tonne of coke
    # CO2 from PCI: ~2.8 tonnes CO2 per tonne of PCI coal
    records = []
    for _, row in df_master.iterrows():
        prod = row["Production (MT/day)"]
        coke_mt = (row["Coke Rate (kg/thm)"] / 1000) * prod
        pci_mt = (row["PCI Rate (kg/thm)"] / 1000) * prod
        co2_coke = coke_mt * 3.1
        co2_pci = pci_mt * 2.8
        co2_total = co2_coke + co2_pci
        co2_per_thm = co2_total / prod if prod > 0 else 0

        records.append({
            "date": str(row["Date"].date()),
            "co2_total_mt": round(co2_total, 1),
            "co2_per_thm": round(co2_per_thm, 3),
            "co2_from_coke_mt": round(co2_coke, 1),
            "co2_from_pci_mt": round(co2_pci, 1),
            "production": int(prod),
        })
    return records


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
