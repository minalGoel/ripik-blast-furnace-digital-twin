# BF2 Digital Twin — Application Architecture & User Journeys

## Design Principles (from RESEARCH.md)

1. **Input-first**: 70% of BF KPI variability comes from raw material inputs. The UI leads with input quality, not process controls.
2. **Monitor → Analyze → Predict → Control**: Follow Ripik's maturity model. Each tab maps to a maturity step.
3. **Economic translation everywhere**: Every metric, alert, and recommendation shows ₹ impact. Not "fuel rate is high" but "fuel rate is costing ₹4.2L extra today."
4. **Golden batch benchmarking**: Define what "good" looks like (P10 operating days) and constantly compare against it. Not just anomaly detection, but proximity to optimal.
5. **Explainable AI**: Every prediction shows contribution breakdown. Operators see WHY, not just WHAT.
6. **Modern UX**: Dark theme, clean typography, no SCADA aesthetic. Think Bloomberg Terminal meets Figma.
7. **Operator trust**: Confidence intervals on all predictions. Transparent about model limitations.

---

## User Persona: BF Plant Manager

**Context**: Oversees BF2 daily operations. Needs to make decisions about burden mix, blast parameters, and maintenance. Reports to VP Operations on production/cost KPIs. Evaluated on: Production throughput, Fuel Rate, EBITDA contribution.

**Key questions they ask every morning**:
1. "How did we do yesterday? Are we on track for monthly targets?"
2. "What's the quality of raw materials coming in today? Any concerns?"
3. "Where is the biggest opportunity to save money right now?"
4. "Is the furnace healthy? Any early warnings I should know about?"

---

## Application Structure: 4 Tabs

### Tab 1: MONITOR (Morning Coffee View)
**Purpose**: At-a-glance status — what happened, what's happening, what needs attention.

**Layout**:
```
┌──────────────────────────────────────────────────────────────────┐
│  BF2 DIGITAL TWIN                    [Monitor] [Analyze] [Optimize] [P&L]│
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  ┌─── TODAY'S SCORECARD ─────────────────────────────────────┐  │
│  │  Production    4,350 MT   ▲ vs 4,175 avg   Golden: 4,450  │  │
│  │  Fuel Rate     542 kg/thm ▼ vs 556 avg     Golden: 535    │  │
│  │  Coke Rate     348 kg/thm ▼ vs 365 avg     Golden: 340    │  │
│  │  P&L Impact    ₹+3.2L today vs average                    │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌─── INPUT QUALITY HEALTH ──────────────────────────────────┐  │
│  │  ● Sinter:  Fe=52.8% ⚠ SiO₂=6.4%    [Within range]      │  │
│  │  ● Coke:    M40=86.2 ✓ M10=6.1 ✓     [Good]              │  │
│  │  ● Pellet:  Fe=63.1% ✓ Al₂O₃=3.2% ✓  [Good]              │  │
│  │  ● Iron Ore: Fe=65.2% ✓               [Good]              │  │
│  │  INPUT QUALITY SCORE: 78/100  (Golden: 85+)               │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌─── 30-DAY PRODUCTION TREND ───┐ ┌─── ALERTS ────────────┐  │
│  │  [sparkline chart]             │ │ ⚠ Sinter SiO₂ above  │  │
│  │  with golden band overlay      │ │   P75 — est. ₹1.8L   │  │
│  │                                │ │   impact if persists  │  │
│  │  [fuel rate mini chart]        │ │ ✓ Coke quality good   │  │
│  │                                │ │   today (+₹0.8L)      │  │
│  └────────────────────────────────┘ └───────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
```

**Key elements**:
- **Scorecard**: Today vs average vs "golden batch" (P10 best days)
- **Input Quality Health**: Traffic-light status for each raw material, with deviation from golden range
- **Input Quality Score**: Composite 0-100 score weighting the input variables by their impact on production
- **Trend mini-charts**: 30-day production and fuel rate with golden band
- **Alerts**: Prioritized by ₹ impact, not severity level

### Tab 2: ANALYZE (Deep Dive)
**Purpose**: Historical intelligence — understand patterns, compare periods, identify root causes.

**Sections**:
1. **Time Series Explorer**: Production, Fuel Rate, Coke Rate, PCI Rate over selectable time range with golden band overlay
2. **Input Quality Trends**: Raw material quality parameters over time, with annotations on what changed
3. **Correlation Heatmap**: Interactive correlation matrix showing which inputs are currently driving outputs
4. **Variable Contribution Waterfall**: "Today vs Yesterday — what changed and how much did each variable contribute to the Production/Fuel Rate difference?"
5. **Day Comparison**: Select any two days and see side-by-side comparison of all parameters
6. **Operating Regime**: Scatter plot of Production vs Fuel Rate colored by day, with golden zone highlighted

### Tab 3: OPTIMIZE (What-If Simulator)
**Purpose**: Given today's raw material quality (fixed inputs), what should we set the controllable parameters to?

**Layout**:
```
┌──────────────────────────────────────────────────────────────────┐
│  OPTIMIZER — Given Today's Raw Materials                         │
├───────────────────────┬──────────────────────────────────────────┤
│                       │                                          │
│  CURRENT RAW MATERIALS│  CONTROLLABLE PARAMETERS                 │
│  (read-only, today's) │  (adjust with sliders)                   │
│                       │                                          │
│  Sinter Fe:  52.8%    │  Sinter %:    ──●── 59.6%               │
│  Sinter SiO₂: 6.4%   │  Pellet %:    ──●── 32.5%               │
│  Coke M40:   86.2     │  Iron Ore %:  ──●── 7.5%                │
│  Coke M10:   6.1      │  Wind Volume: ──●── 2780 Nm³/min        │
│  ...                  │  PCI Rate:    ──●── 180 kg/thm          │
│                       │                                          │
│  INPUT QUALITY: 78/100│  [SUGGEST OPTIMAL] [RESET]               │
│                       │                                          │
├───────────────────────┴──────────────────────────────────────────┤
│                                                                  │
│  PREDICTED OUTCOMES                                              │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  Production:  4,380 MT/day  (±120 MT, 80% CI)          │    │
│  │  Coke Rate:   345 kg/thm   (±12 kg/thm, 80% CI)       │    │
│  │  Fuel Rate:   525 kg/thm   (derived: Coke + PCI)       │    │
│  │  ₹ Impact:    +₹4.8L/day vs current settings           │    │
│  └─────────────────────────────────────────────────────────┘    │
│                                                                  │
│  WHY THIS PREDICTION (Feature Contributions)                     │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  Coke M40 (86.2) ════════████████   +180 MT             │    │
│  │  PCI Rate (180)   ═══════████████   +150 MT             │    │
│  │  Wind Vol (2780)  ═══════███████    +120 MT             │    │
│  │  Sinter SiO₂ (6.4) ═════████       -40 MT              │    │
│  │  ...                                                     │    │
│  └─────────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────┘
```

**Key elements**:
- Left panel: Today's raw material quality (read-only, from latest data)
- Right panel: Sliders for controllable parameters
- "Suggest Optimal" button: ML-driven recommendation for best settings
- Predictions with confidence intervals
- Feature contribution waterfall: shows WHY the model predicts what it predicts
- Economic impact in ₹

### Tab 4: P&L (Economic Intelligence)
**Purpose**: Translate operations into money. The "board meeting" view.

**Sections**:
1. **Monthly EBITDA Tracker**: Revenue (from production) minus costs (fuel, materials)
2. **Daily P&L Waterfall**: Revenue from production − Coke cost − PCI cost − Other = Daily EBITDA contribution
3. **Optimization Opportunity**: "If we had operated at golden batch all month, EBITDA would be ₹X Cr higher"
4. **Cost Breakdown**: Pie chart of input costs (coke dominates at ~60%)
5. **Savings Tracker**: Cumulative savings from operating closer to golden batch

---

## Technical Architecture

```
┌───────────────────────────────────────────────┐
│                  FRONTEND                      │
│              Next.js + Tailwind                │
│                                               │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────┐│
│  │ Monitor │ │ Analyze │ │Optimize │ │ P&L ││
│  └────┬────┘ └────┬────┘ └────┬────┘ └──┬──┘│
│       │           │           │          │    │
│       └───────────┴───────┬───┴──────────┘    │
│                           │                    │
│                    API calls                   │
└───────────────────────────┬───────────────────┘
                            │
                            ▼
┌───────────────────────────────────────────────┐
│                  BACKEND                       │
│               FastAPI (Python)                 │
│                                               │
│  ┌──────────────┐  ┌──────────────────────┐  │
│  │ /api/status   │  │ /api/predict         │  │
│  │ /api/history  │  │ /api/optimize        │  │
│  │ /api/alerts   │  │ /api/feature-contrib │  │
│  │ /api/pnl      │  │ /api/golden-batch    │  │
│  └──────┬───────┘  └──────────┬───────────┘  │
│         │                      │               │
│    ┌────┴──────────────────────┴────┐         │
│    │       Model Inference Engine    │         │
│    │  - Production model (GB/XGB)   │         │
│    │  - Coke Rate model             │         │
│    │  - Optimization (scipy)        │         │
│    │  - Golden batch calculator     │         │
│    └────────────┬───────────────────┘         │
│                 │                              │
│         ┌───────┴───────┐                     │
│         │  Data Layer   │                     │
│         │  - Pickle models                    │
│         │  - Historical JSON                  │
│         │  - Feature metadata                 │
│         └───────────────┘                     │
└───────────────────────────────────────────────┘
```

---

## Golden Batch Definition

From the 310 clean operating days, define "golden batch" as the **top 10% (31 days)** with:
- Highest Production AND lowest Fuel Rate simultaneously

Golden batch parameter ranges become the benchmark displayed throughout the UI.

---

## Economic Model

### Revenue
- Hot Metal Price: ~₹35,000/MT (approximate)
- Daily Revenue = Production (MT) × Price per MT

### Costs
- Coke cost: ~₹25,000/MT of coke
- PCI coal cost: ~₹12,000/MT
- Other costs (ore, pellet, flux, power): ~₹8,000/MT of hot metal

### EBITDA Impact Formula
```
Daily Coke Cost = (Coke Rate / 1000) × Production × Coke Price per MT
Daily PCI Cost  = (PCI Rate / 1000) × Production × PCI Price per MT
Daily Revenue   = Production × HM Price per MT
Daily EBITDA ≈ Revenue - Coke Cost - PCI Cost - Other Costs
```

A 1 kg/thm reduction in Coke Rate on 4,175 MT/day production:
= 4.175 MT/day less coke × ₹25,000/MT = **₹1.04L/day** = **₹3.8 Cr/year**
