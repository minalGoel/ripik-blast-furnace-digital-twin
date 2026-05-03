# Blast Furnace Digital Twin — Product Design

## What This Is

A decision automation system for blast furnace operations. Not a dashboard. Not monitoring software. A system that infers hidden furnace state, predicts what's coming, recommends what to do, and translates every recommendation into rupees.

The "vibe-coded" premise: this should feel like a modern quant terminal — dark, luminous, alive — not 1990s SCADA. Every screen answers "what should I do next?" not just "what is happening?"

---

## Foundational Insight

**70% of blast furnace KPI variability comes from input variability, not process control.**

This is the single most important finding from Ripik.AI's analysis across 8 blast furnaces at 6 of the global top 10 steel producers. It means:
- The best process control in the world can only address 30% of the problem
- The real gains come from measuring inputs accurately and adapting operations to input quality in real-time
- Our product must be **input-quality-first**, not sensor-dashboard-first

---

## Users

### Primary: Shift Operators (real-time, every 15 min)
- "Should I adjust the blast? The pressures look off."
- "Is the hearth draining properly? When should I tap?"
- "The thermal state is drifting — is this coke quality or charging?"
- **Need:** Alerts, recommendations, anomaly explanations. High-contrast visuals. One-glance furnace health.
- **Reach them where they are:** WhatsApp alerts, mobile-friendly, not just desktop.

### Secondary: Process Engineers (daily/weekly optimization)
- "What's causing the silicon excursion this week?"
- "How should I adjust the burden recipe given this coke batch?"
- "What-if I increase PCI by 5%?"
- **Need:** Historical replay, simulation sandbox, root cause analysis, correlation tools.

### Tertiary: Plant Managers (strategic, monthly)
- "Are we hitting productivity and fuel rate targets?"
- "What's our cost per tonne trending?"
- "Where are the biggest levers for improvement?"
- **Need:** Executive KPI view, cost modeling, benchmarking.

### Also Serves:
- **Maintenance Engineers** — Hearth refractory health, tuyere condition, cooling system performance
- **Safety/Environmental Officers** — Emission tracking, anomaly/incident logs, audit trails
- **New Operators (Training)** — Historical scenario replay as a safe practice environment

---

## Design Language: Industrial Zen

### Visual Identity
- **Dark mode foundation** — Deep obsidian background. The furnace is dark; the data glows.
- **Molten color palette** — Oranges and reds for thermal data, electric blues for gas/pressure, greens for normal ranges. Data points should feel luminous against the dark canvas.
- **Typography** — Clean, monospace for data; sans-serif for labels. High contrast. No decoration.

### Interaction Principles
- **Progressive disclosure** — Don't show 3000 sensors at once. Show furnace health at a glance (one number), fan out to zones on click, drill to individual sensors on demand.
- **Ghost state for simulation** — When running what-if scenarios, the entire UI shifts to a distinct blue/translucent treatment so operators NEVER confuse projected state with live state.
- **Signal over noise** — Every element on screen must earn its place. If an operator doesn't need it in the next 15 minutes, it's behind a click.

---

## Core Product Architecture

### The Centerpiece: Furnace Stability Index (FSI)

A single composite score (0-100) synthesizing:
- Thermal state (hearth temps, wall profile, RAFT)
- Permeability (pressure drops, gas flow distribution)
- Gas utilization (etaCO trend)
- Burden descent regularity (stock line behavior)
- Hearth drainage (tapping rhythm, liquid level)
- Raw material quality deviation from golden batch

This is the heartbeat of the entire product. When FSI is high, the furnace is humming. When it drops, everything else fans out to explain why.

---

## Six Modules

### Module 1: Furnace Pulse (Live State)
The "glass furnace" — making the invisible visible.

**Features:**
- **Furnace cross-section visualization** with color-mapped temperature zones (hearth, bosh, belly, shaft, throat). Not a static diagram — a living heatmap updated from thermocouple data.
- **Tuyere ring view** — Radial display of all tuyeres with individual blast parameters. Circumferential symmetry at a glance — asymmetry is immediately visible.
- **Hearth thermal map** — Bottom and wall thermocouple data rendered as a 2D heatmap. The most critical safety display.
- **Gas flow profile** — Top gas composition (CO, CO2, H2) and pressure drop across zones indicating permeability state.
- **Burden descent tracker** — Stock line level, charging sequence timeline, estimated burden position in furnace.
- **FSI front and center** — The single number with a trend spark-line. Tap to explode into contributing factors.

**Key real-time KPIs (always visible):**
- RAFT (°C)
- Productivity (t/day)
- Coke rate (kg/thm)
- Fuel rate (kg/thm)
- Slag rate (kg/thm)
- Hot metal temperature (°C)
- Hot metal Si (%)
- Hot metal S (%)
- etaCO (%)
- Permeability index

**Natural Language Feed:**
A curated event stream in plain language running alongside the visualization:
- *"14:32 — Gas utilization dropped to 44.2% (below 45% threshold). Likely cause: center-heavy charging in last 3 cycles. Suggested: widen ore distribution to rings 8-10."*
- *"09:15 — Coke CSR from latest batch: 62.1 (spec: >64). Impact: expect ~1.5% permeability reduction over next 8 hours."*
- *"11:40 — FSI dropped from 78 to 63. Primary driver: hearth thermal asymmetry (east side +40°C above baseline)."*

---

### Module 2: Raw Material Intelligence
Attacks the 70% — input quality is where most variability originates.

**Features:**
- **Incoming quality dashboard** — Current batch properties for every material:
  - Coke: CSR, CRI, M40, M10, ash%, moisture%, VM%, size distribution
  - Sinter: RI, RDI, FeO, basicity, tumbler index, size distribution
  - Pellets, lump ore, fluxes: chemistry and physical properties
- **Quality trend tracking** with specification bands — highlight when materials drift out of golden range
- **Golden Batch definition** — Based on Ripik's concept: AI correlates input quality ranges with best furnace KPI outcomes. Visually shows "you're in the golden zone" or "you've drifted — here's what to adjust"
- **Burden calculator** — Given current raw material qualities, recommend optimal burden recipe (sinter/pellet/lump ratios, coke rate, flux additions) to hit target slag basicity, HM Si, and productivity
- **Impact simulator** — "If coke CSR drops by 3 points, what happens to coke rate and permeability?" with confidence intervals
- **Size distribution analysis** — Particle size impact on permeability (connects to Ripik sizing data)

---

### Module 3: Decision Engine (Predictions + Recommendations)
The core value layer. Every output must carry: **predicted impact + confidence level + economic translation.**

**Prediction Models:**
- **Hot metal Si prediction** — 60-90 minutes ahead. Target: >90% accuracy. Uses dynamic feature selection (variables that matter shift over time — BOSVRRFE approach)
- **Hot metal temperature prediction** — Same horizon
- **etaCO forecast** — Gas utilization trend prediction
- **Thermal state trajectory** — Where hearth and wall temps are heading
- **Permeability forecast** — Early warning of gas flow distribution problems

**Recommendation Engine:**
Each recommendation is a card showing:
```
[RECOMMENDATION]
Reduce ore/coke ratio by 0.02 for next 3 charges

[WHY]
Si trending up (0.72% → predicted 0.85%) driven by
RAFT increase from coke moisture drop (8.2% → 6.8%)

[EXPECTED IMPACT]
Si reduction: ~0.08% | Confidence: High (87%)

[ECONOMIC VALUE]
₹1.2 lakh/day saved from reduced Si penalty at SMS

[ACTION]  [DISMISS]  [EXPLAIN MORE]
```

**Root Cause Analysis:**
When any KPI deviates, automatic causal chain tracing:
- Was it raw material quality? (which material, which property)
- Was it charging pattern? (distribution change, sequence change)
- Was it blast condition? (volume, temperature, moisture, O2)
- Was it an external event? (tap delay, cooling issue)

**What-If Simulator:**
Process engineers can adjust any input and see simulated outcomes:
- Change blast temperature, volume, O2 enrichment, moisture
- Change PCI rate
- Change burden composition
- Change charging matrix
- Simulator runs hybrid physics+ML models (mass/heat balance as constraints, ML for nonlinear interactions)
- Results displayed in ghost-state UI (blue/translucent) — clearly not live data
- Shows projected KPI trajectories with confidence bands

---

### Module 4: Hearth Health Monitor
The hearth is the most critical and most expensive part. Hearth failure = catastrophic, campaign-ending event.

**Features:**
- **3D thermal model** of hearth refractory with thermocouple positions mapped. Color-coded by temperature and by remaining lining thickness.
- **Refractory wear estimation** — Inverse heat transfer models infer remaining lining thickness from temperature profiles. Key indicator: position of 1150°C isotherm (as carbon erodes, isotherm migrates outward). Updated every 4-8 hours, trended over weeks/months.
- **Wear rate projection** — Per-zone trajectory projecting when each area reaches minimum safe thickness. Gives **12-18 month decision window** for reline planning.
- **Deadman state assessment** — Floating vs. sitting deadman. Active vs. inactive zones inferred from drainage patterns and thermal data.
- **Hearth drainage model** — Liquid level estimation, tap hole condition tracking, tapping rhythm analysis.
- **Circumferential analysis** — Detect thermal asymmetry indicating uneven wear, skull buildup, or cooling system problems.
- **Campaign timeline** — Where are we in the campaign? Major events annotated. Projected remaining life.

---

### Module 5: Operations & Reporting
Ties everything together for performance tracking and continuous improvement.

**Features:**
- **Auto-generated shift reports** — Replace manual log books. Every shift gets a structured summary: KPIs, events, recommendations given, actions taken, quality results.
- **Daily/weekly/monthly KPI dashboards** — Benchmarked against historical best, golden batch periods, and targets.
- **Historical replay** — Scrub through any time period, see the furnace state evolve. Compare good shifts vs. bad shifts side-by-side. This doubles as a training tool for new operators.
- **Shift comparison** — Which shift crew achieves best results? What do they do differently?
- **Cost modeling** — Raw material cost per tonne of hot metal. Sensitivity analysis: if coke price changes by ₹X, what's the impact on cost per tonne?
- **Anomaly log** — Every detected anomaly (channeling, hanging, slipping, scaffold) with timestamp, detection method, severity, response taken, outcome.

---

### Module 6: Carbon & Emissions Tracker
Increasingly non-optional as ESG reporting becomes mandatory.

**Features:**
- **Real-time CO2 intensity** — Tonnes CO2 per tonne of hot metal, calculated from fuel inputs and top gas composition.
- **Carbon ledger** — Daily/monthly tracking against plant targets and regulatory requirements. Displayed with the gravity of a P&L statement.
- **Emission breakdown** — Which input contributes most to carbon (coke vs. PCI vs. limestone decomposition vs. other).
- **Fuel mix optimizer** — Model impact of increasing PCI, using different coke, or injecting natural gas/hydrogen on both cost AND carbon.
- **Reporting exports** — Structured data for ESG/sustainability reports.

---

## Modeling Approach: Hybrid Physics + ML

**Steel plants do not trust pure black-box AI.** This is the #1 adoption barrier across the industry.

### Our approach:
1. **Physics as skeleton** — Mass balance, heat balance, Rist diagram relationships define the model structure. These are inviolable constraints.
2. **ML as muscle** — XGBoost, LSTM, attention-based models capture complex nonlinear interactions that physics alone can't model. Trained on BF2-specific historical data.
3. **Explainability as skin** — Every prediction shows contributing factors ranked by importance. "Si is rising because gas utilization dropped 2.5% due to center-heavy charging in the last 6 hours" — not just "Si predicted: 0.85%."
4. **Dynamic adaptation** — Feature importance shifts over time. Models must re-weight automatically (BOSVRRFE-style dynamic feature selection).
5. **Calibrated to THIS furnace** — No generic models. Everything trained and validated on BF2 data specifically.

### Maturity Progression (Ripik's proven path):
1. **Monitor** — Soft sensors, real-time dashboards, data quality validation
2. **Analyze** — Golden batch identification, correlation analysis, RCA
3. **Predict** — Si/temp/etaCO forecasting, anomaly early warning
4. **Recommend** — Operator decision support with economic translation
5. **Control** (future) — Closed-loop automation integrated with L2 systems

Don't skip steps. Each step builds trust for the next.

---

## Data Quality Layer (Non-Negotiable Foundation)

Before any model works, we need:
- **Sensor validation pipeline** — Detect stuck sensors, outliers, drift, impossible values
- **Missing data handling** — Interpolation strategies appropriate to each sensor type and sampling rate
- **Cross-validation between sources** — Log book entries vs. FTDM automated readings vs. lab results
- **Data quality score** — Per-sensor and per-time-period confidence rating visible to users
- **Ingestion pipeline** — Parse all Excel sources into structured time-series database with proper indexing

---

## Tech Stack

```
Frontend:     Next.js + TypeScript + Tailwind CSS (dark theme)
├── Viz:      D3.js (furnace cross-section, heatmaps, tuyere ring)
│             Recharts (time series, KPI trends)
│             React Three Fiber (3D hearth model if needed)
├── State:    React Query (data fetching + caching)
├── UI:       shadcn/ui components
└── Feed:     Real-time event stream via WebSocket

Backend:      Python FastAPI
├── Data:     pandas for Excel ingestion
│             SQLite → PostgreSQL as needed
├── Models:   scikit-learn, XGBoost for tabular predictions
│             PyTorch for LSTM/attention-based time series
├── Physics:  numpy/scipy for mass/heat balance calculations
├── API:      REST + WebSocket for real-time updates
└── Tasks:    Celery or simple background workers for model training

Data Layer:
├── Raw:      Excel files (current dataset)
├── Processed: Cleaned time-series in relational DB
├── Features: Pre-computed feature store for ML models
└── Models:   Trained model artifacts + versioning
```

---

## Data Model

### Time-Series (high frequency)
```
furnace_parameters    — timestamp, parameter_name, value, unit, quality_flag
temperatures          — timestamp, location, zone, sensor_id, value
gas_analysis          — timestamp, CO%, CO2%, H2%, N2%, top_temp
blast_parameters      — timestamp, volume, pressure, temp, O2_enrichment, moisture
```

### Event/Batch Data
```
charges               — timestamp, material, weight, chute_angle, rings, sequence_num
casts                 — start_time, end_time, tap_hole, HM_weight, HM_temp, Si%, S%, Mn%,
                        slag_weight, slag_basicity, slag_Al2O3
raw_material_quality  — date, material, property, value, spec_min, spec_max
coke_quality          — date, CSR, CRI, M40, M10, ash%, moisture%, VM%, size_distribution
sinter_quality        — date, RI, RDI, FeO, basicity, TI, size_distribution
```

### Derived/Calculated
```
kpi_daily             — date, productivity, coke_rate, fuel_rate, slag_rate,
                        avg_HM_temp, avg_Si, avg_S, etaCO, CO2_per_thm
hearth_thermal_state  — timestamp, zone, temperature, inferred_lining_thickness,
                        wear_rate, projected_remaining_life
predictions           — timestamp, target, predicted_value, confidence,
                        top_contributing_factors (JSON), economic_impact
fsi_log               — timestamp, fsi_score, component_scores (JSON)
anomaly_log           — timestamp, type, severity, detection_method,
                        affected_parameters, recommended_action
```

---

## Phased Build Plan

### Phase 1: Foundation (start here)
- Data ingestion pipeline — parse all Excel files into structured DB
- Data quality validation and sensor health scoring
- Core dashboard skeleton — furnace schematic + key KPI time series
- Raw material quality viewer with spec bands
- Basic FSI (simple weighted composite to start)

### Phase 2: Analytics
- Historical correlation analysis (which inputs drive which KPIs)
- Golden batch identification
- Hearth temperature heatmap with trend overlays
- etaCO root cause analysis
- Auto-generated shift reports replacing manual log books
- Shift-over-shift comparison

### Phase 3: Prediction
- Hot metal Si and temperature prediction models (60-90 min horizon)
- etaCO forecasting
- Anomaly detection (channeling, hanging, slipping early warning)
- Burden recommendation engine with economic translation
- Natural language event feed

### Phase 4: Advanced
- What-if simulator with ghost-state UI
- Hearth refractory wear model with campaign life projection
- Carbon & emissions tracker
- Cost optimization engine
- Historical replay / training mode

---

## Success Metrics

Tied to economic outcomes — if we can't measure these, the product is noise.

| Metric | Target | Benchmark |
|--------|--------|-----------|
| Coke rate reduction | 2-5% | Tata Steel: 2.5% = ₹45 Cr/yr |
| Si variability reduction | 20-40% | Ripik: 40%, Fero Labs: 20% |
| Off-spec hot metal reduction | From 30-40% to <10% | Industry benchmarks |
| Prediction accuracy (Si, temp) | >90% at 60-90 min | Published research |
| Operator adoption | >80% daily use | Tata Steel benchmark |
| Unplanned downtime reduction | 10-30% | ArcelorMittal: 30% |

---

## What We Are NOT Building
- VR/AR headset interfaces (scope creep)
- Live SCADA/OPC-UA integration (we work from historical data)
- CFD/DEM physics simulation (too slow for real-time)
- Generic platform for all furnace types (this is BF2-specific)
- Another SCADA screen
