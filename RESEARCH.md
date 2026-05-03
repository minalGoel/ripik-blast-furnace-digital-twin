# Blast Furnace Digital Twin — Domain Research & Product Intelligence

## 1. What Ripik.AI Actually Does

### Company Profile
- **Founded:** 2021 by Pinak Dattaray (CEO)
- **Funding:** $14.2M total across 5 rounds (latest: $7.03M seed, Sep 2024)
- **Investors:** Accel, Y Combinator (S22 batch), Titan Capital, Force Ventures, Venture Highway, 14 unicorn founders, 9 McKinsey senior partners as angels
- **Revenue:** ₹12.1 Cr (~$1.45M) as of Mar 2024
- **Team:** Ex-IITians, MIT, Google backgrounds; 30+ years combined experience in cement, steel, metals, pharma
- **Certifications:** SOC2, GDPR, ISO compliant

### Core Platform: Vision AI Agents
Ripik.AI is fundamentally a **computer vision platform**, not a traditional process analytics company. Their platform hosts and manages hundreds of Vision AI Agents that can be customized, deployed, and scaled with a single click. Key characteristics:
- Continuous video feed monitoring with real-time alerts
- Pre-built integrations: WhatsApp, SCADA, L2 systems
- Role-based dashboards for CXOs and plant teams
- Deployment in under a week with pre-built models
- Scales to thousands of AI agents enterprise-wide

### Ripik's Blast Furnace Product Suite
Ripik has a specific, well-defined BF product covering these modules:

| Module | What It Does | Key Results |
|--------|-------------|-------------|
| **Raw Material Sizing** | CV-based particle size distribution for coke, sinter, pellets, lump ore. Replaces manual sampling (3/day → 4000/day). >90% accuracy vs 30-40% manual | 3% fuel rate reduction from precise coke sizing alone |
| **Nut Coke Detection** | Detects when nut coke is accidentally sent instead of BF coke on charging conveyor | Prevents furnace destabilization events |
| **Foreign Particle Detection** | Identifies contaminants in raw material feed | Prevents burden quality issues |
| **Tuyere Monitoring** | Real-time CV monitoring of all tuyeres — detects sticking, lance off-centering, choking | Eliminates manual tuyere inspections, extends tuyere lifespan |
| **Ladle IR Thermography** | Infrared monitoring of ladle thermal state | Hot metal temperature management |
| **Molten Metal Level Monitoring** | IR + optical analytics for continuous level measurement | Automated alerts + closed-loop control for tapping |
| **Hot Metal Si Prediction** | Predicts Si content for upcoming cast from raw material + process parameters. Recommends PCI/RAFT adjustments | 40% reduction in Si standard deviation |
| **etaCO RCA** | Real-time root cause analysis for gas utilization drops. Identifies variables positively/negatively impacting etaCO | Actionable recommendations to maintain high etaCO |
| **Burden Mix Optimization** | Optimizes ore/coke/flux ratios based on current material qualities | Better stability and fuel efficiency |

### Ripik's 4-Step Framework for BF Stabilization
Deployed at **6 of the global top 10 steel producers** (including ArcelorMittal, US Steel, Nucor, Tata Steel, JSW Steel). Analyzed across 8 blast furnaces.

**Critical insight: 70% of blast furnace KPI variability is caused by variability in INPUT parameters — not by process control settings.**

The framework addresses 4 root sources of variability (raw materials, charging, casting, process control) through:

1. **Soft Sensorization** — CV and AI models create virtual measurement layers, detecting deviations the moment they occur
2. **Golden Batch Analytics** — Identifies optimal operating windows by correlating soft sensor data with furnace KPIs to find exact input parameter ranges that produce best outcomes
3. **Early Warning Models** — Predictive alerts before problems manifest in KPIs
4. **Closed-Loop Control** — Automated adjustments integrated directly into furnace control systems

**Published results from this framework:**
- ~70% reduction in hot metal standard deviation
- ~10% coke rate reduction
- ~20% PCI increase
- ~13% productivity improvement
- 95% accuracy in hotspot detection
- 70% reduction in temperature-related failures
- Combined financial impact can exceed **₹300 Cr/year** for a single large blast furnace

---

## 2. Competitive Landscape

### Tier 1: OEM/Equipment Vendors (bundled with plant equipment)
| Company | Approach | Notes |
|---------|----------|-------|
| **Primetals Technologies** (Mitsubishi) | Full automation + digital twin for BF. AI-driven models, spiral charging optimization, predictive maintenance | Bundled with new furnace builds. Expensive, closed ecosystem |
| **SMS Group** | Process optimization, Level 2 automation | Traditional automation, less AI-native |
| **Danieli** | Automation + basic analytics | Similar to SMS — equipment-first |

### Tier 2: Steel Company Internal Programs
| Company | Achievement | Scale |
|---------|-------------|-------|
| **Tata Steel** | **$1.4B cumulative savings** (2015-2020). First pilot on BF#7 Jamshedpur: 2.5% coke rate reduction = ₹45 Cr/year on one furnace. Tested 847 burden combinations virtually in 2 days | 250+ digital twin models across 15 plants. Established iROC (Industrial Revolution Optimization Center). Remote optimization of UK, Netherlands, Thailand plants from Jamshedpur |
| **ArcelorMittal** | 12% energy reduction, 8% productivity increase, 30% reduction in unplanned downtime | Multiple European plants |
| **POSCO** | Smart factory program with AI-driven BF optimization | Korea-focused |
| **Nippon Steel** | Advanced process models | Japan-focused, less published data |
| **Baosteel** | Intelligent BF operation platform in control center | China-focused |

### Tier 3: AI/Software Startups
| Company | Focus | Differentiation |
|---------|-------|-----------------|
| **Ripik.AI** | Vision AI agents for process manufacturing (steel, cement) | Computer vision first; raw material quality is the wedge |
| **Fero Labs** | Industrial process optimization (steel, chemicals, cement) | White-box ML — explainable models. 20% reduction in Si variability, 5% coke savings with ArcelorMittal |
| **iFactory / OxMaint** | Digital twin platforms for steel plants | More generic platform play |

### Key Differentiation Insight
- **OEM vendors** sell digital twins bundled with ₹1000Cr+ equipment deals — expensive, locked-in
- **Internal programs** (Tata, ArcelorMittal) are custom-built with massive data science teams — not transferable
- **Ripik's wedge** is computer vision on raw materials (the input side) — this is where 70% of variability originates
- **Fero Labs' wedge** is explainability — white-box models that operators actually trust
- **Gap in market**: No one has a beautiful, modern, accessible product. Everything looks like 1990s SCADA software

---

## 3. AI/ML Techniques That Actually Work in Blast Furnaces

### Silicon Prediction (most researched problem)
- **Models:** LSTM, NARX, SVR, XGBoost, attention-based deep learning
- **Best results:** 92% prediction accuracy, 60-90 minutes ahead
- **Key insight:** Dynamic feature selection outperforms static — the variables that matter shift over time (BOSVRRFE approach)
- **Impact:** Manual operations show 30-40% off-spec rates → AI reduces to <10%
- **State of art:** Tata Steel achieved 68% reduction in quality deviations

### Gas Utilization (etaCO) Optimization
- **Why it matters:** Each 1% improvement in gas utilization reduces coke rate by 8-10 kg/thm
- **Approach:** Multivariate regression + RCA to identify contributing factors
- **Key variables:** Burden distribution, blast parameters, raw material quality, charging sequence

### Anomaly Detection (channeling, hanging, slipping)
- **Shaft pressure analysis:** Adversarial autoencoders + variational mode decomposition detect pressure pattern anomalies
- **Vision-based:** Burden surface video analysis extracts multilevel features to detect hanging, collapsing, irregular gas flow
- **Thermal monitoring:** AI correlates stack temperature anomalies with burden distribution to detect scaffolding (reduces reduction efficiency 5-10%)

### Hearth Erosion Monitoring
- **Method:** Inverse heat transfer models on thermocouple data
- **Key indicator:** Position of 1150°C isotherm — as carbon block erodes, isotherm migrates outward
- **Update frequency:** Every 4-8 hours, trending over weeks/months
- **Value:** Gives 12-18 month decision window for reline planning

### Permeability Prediction
- **Models:** Multi-layer extreme learning machines + wavelet transform
- **Purpose:** Early detection of gas flow distribution problems

### Soft Sensors (virtual measurements)
- **Applications:** Temperature field estimation, raceway depth, cohesive zone position, gas composition at unmeasured points
- **Techniques:** PCA for dimensionality reduction + SVM/deep learning for estimation
- **Trend:** Attention mechanism-aided models combining data-driven + knowledge-based approaches

### What-If Simulation
- **State of art:** Purdue's Integrated Virtual Blast Furnace (IVBF) — pre-simulates baseline cases, trains neural network Reduced Order Models (ROMs) for near-real-time what-if scenarios
- **Practical approach:** Hybrid physics (mass/heat balance) + ML for speed
- **Example:** Tata Steel tested 847 burden combinations virtually in 2 days, found optimal recipe, achieved 4.2% coke reduction immediately

---

## 4. The Hybrid Physics+ML Approach (Why It Matters)

**Steel plants do not trust pure black-box models.** This is the #1 adoption barrier.

The winning approach combines:
1. **Physics constraints** — Mass balance, heat balance, Rist diagram relationships baked into model structure
2. **Data-driven learning** — ML captures complex nonlinear interactions physics alone can't model
3. **Explainability** — Every recommendation shows the "why" in terms operators understand

Fero Labs calls this "white-box ML." Ripik achieves it through CV-based soft sensors that give physically meaningful measurements (you can literally SEE the coke size distribution).

**For our digital twin, this means:**
- Don't build pure statistical models
- Use physical relationships (mass balance, heat balance) as constraints/features
- Every prediction must come with an explanation chain
- Show operators what changed and why it matters, not just numbers

---

## 5. Economic Context

### Cost of a Blast Furnace
- Campaign life: 10-15 years before reline
- Reline cost: $50-100M+
- Daily production: 3,000-10,000 tonnes hot metal depending on size
- Running cost dominated by: coke (~60% of input cost), then ore, then energy

### Value of Optimization
| Improvement | Annual Savings (large BF) |
|-------------|--------------------------|
| 1% coke rate reduction | ₹15-30 Cr/year |
| 2.5% coke rate reduction | ₹45 Cr/year (Tata Steel actual) |
| 10% coke rate reduction | ₹300 Cr/year (Ripik framework actual) |
| 1% productivity increase | ₹5-15 Cr/year |
| Avoid 1 day unplanned downtime | ₹2-5 Cr |
| Extend campaign by 1 year | ₹50-100 Cr (avoided reline) |

### Why Raw Material Quality is the Biggest Lever
Ripik's analysis across 8 blast furnaces: **70% of KPI variability comes from input variability, not process control.** This means:
- The best process control in the world can only address 30% of the problem
- The real gains come from: (a) measuring inputs accurately, (b) adapting operations to input quality in real-time
- This is why Ripik's CV-based sizing is their wedge — it attacks the 70%

---

## 6. Decarbonization & Emissions Context

### Current State (2025-2026)
- Blast furnaces account for ~70% of steel plant energy use and CO2 emissions
- Steel industry produces ~7% of global CO2
- The BF-BOF route emits ~1.8-2.2 tonnes CO2 per tonne of steel

### AI's Role in Decarbonization
- Real-time CO2 intensity tracking per tonne of hot metal
- Optimizing fuel mix (more PCI, less coke) reduces carbon per tonne
- Hydrogen injection trials being modeled through digital twins
- ESG reporting requires granular emission data — AI provides this

### Industry Direction
- HYBRIT (Sweden): First commercial H2-based steel by 2026
- ArcelorMittal Hamburg: 100,000 t/year DRI with H2 by end 2025
- **Reality check:** Transition to H2/DRI is slow. Most BFs will run for 10-20+ more years. Optimizing existing BFs is where near-term value lives.
- AI-powered emission tracking is becoming a compliance requirement, not a nice-to-have

---

## 7. Key Insights for Our Digital Twin Product

### What Ripik Gets Right (and we should learn from)
1. **Input-first philosophy** — 70% of problems originate in raw materials. Start there.
2. **Computer vision as soft sensors** — Creates measurements that didn't exist before
3. **4-step maturity model** — Monitor → Analyze → Predict → Control. Don't try to jump to control on day 1
4. **WhatsApp alerts** — Meet operators where they are, not where you wish they were
5. **Golden batch concept** — Don't just detect bad; define and pursue good

### What the Market Is Missing (our opportunity)
1. **Modern UX** — Everything looks like SCADA. No one has built a beautiful, intuitive BF interface
2. **Integrated view** — Ripik is vision-first (cameras), others are sensor-first (SCADA). No one integrates both naturally
3. **Historical intelligence** — Most tools are real-time only. The ability to replay, compare shifts, and learn from history is underserved
4. **Accessible what-if** — Simulation exists in research (Purdue IVBF) but not in operator-friendly products
5. **Economic translation** — Few tools translate process metrics into money automatically
6. **Carbon tracking integrated with operations** — Currently separate systems

### Anti-Patterns to Avoid
1. **Generic dashboards** — Plants already have SCADA/historians. More charts ≠ more value
2. **Pure black-box AI** — Operators will ignore recommendations they can't understand
3. **Overly academic simulations** — CFD models that take hours to run are useless for real-time decisions
4. **One-size-fits-all** — Every furnace is different. Models must calibrate to the specific BF
5. **Ignoring data quality** — Sensor data is noisy, missing, inconsistent. Garbage in → zero trust

### Success Metrics (from industry benchmarks)
- **Coke rate reduction:** 2-5% is good, 10% is world-class (Ripik claim)
- **Si variability reduction:** 20-40% is achievable
- **Prediction accuracy:** >90% on Si, temperature at 60-90 min horizon
- **Operator adoption:** >80% daily use
- **Off-spec reduction:** From 30-40% (manual) to <10% (AI-assisted)

---

## Sources

- [Ripik.AI — Blast Furnace Operations](https://www.ripik.ai/blast-furnace-operations/)
- [Ripik.AI — AI Furnace Stabilization Framework](https://www.ripik.ai/how-ai-drives-stabilization-in-furnaces-a-data-driven-framework-for-reducing-variability/)
- [Ripik.AI — Raw Material Sizing](https://www.ripik.ai/raw-material-sizing/)
- [Ripik.AI — Nut Coke Tracking Case Study](https://www.ripik.ai/client-stories/a-steel-giant-was-able-to-improve-energy-efficiency-by-3-through-real-time-nut-coke-tracking/)
- [Ripik.AI — Coke Sizing Case Study](https://www.ripik.ai/client-stories/indias-prominent-steel-manufacturer-reduced-3-coal-consumption-by-coke-sizing/)
- [Ripik.AI — Predictive Furnace Monitoring](https://www.ripik.ai/client-stories/predictive-furnace-monitoring-system/)
- [Ripik.AI — About Us](https://www.ripik.ai/about-us/)
- [Tata Steel Digital Twin Savings Case Study](https://ifactory.jrsinnovation.com/blog/tata-steel-digital-twin-savings-case-study)
- [Tata Steel AI Transformation](https://aiexpert.network/case-study-tata-steels-ai-transformation/)
- [Fero Labs — Fuel Rate Minimization](https://www.ferolabs.com/insights/post/use-case-fuel-rate-minimization)
- [BF AI Optimization for Indian Steel Mills](https://ifactoryapp.com/blog/blast-furnace-ai-optimization-real-time-control-for-indian-steel-mills)
- [Dynamic Feature Selection for Silicon Prediction (Nature, 2025)](https://www.nature.com/articles/s41598-025-04542-y)
- [Deep Learning for BF Silicon Forecasting (Springer, 2024)](https://link.springer.com/article/10.1007/s00170-024-13214-6)
- [Data-Driven Soft Sensors in BF Ironmaking Survey](https://link.springer.com/article/10.1631/FITEE.2200366)
- [Automated Anomaly Detection in BF Shaft Pressure](https://pmc.ncbi.nlm.nih.gov/articles/PMC12158386/)
- [Purdue Integrated Virtual Blast Furnace](https://www.osti.gov/servlets/purl/2538104)
- [BF Refractory Monitoring — AI Erosion Detection](https://oxmaint.com/industries/steel-plant/blast-furnace-refractory-monitoring-ai-erosion-detection)
- [BF Optimization with ML and Genetic Algorithms (Wiley, 2025)](https://onlinelibrary.wiley.com/doi/abs/10.1002/srin.202300788)
- [Primetals Technologies — Blast Furnace](https://www.primetals.com/portfolio/ironmaking/blast-furnace)
- [Steel Decarbonisation in 2025 — SteelWatch](https://steelwatch.org/commentary/steel-decarbonisation-in-2025-stagnant-but-far-from-static/)
- [Ripik.AI Funding — Tracxn](https://tracxn.com/d/companies/ripik.ai/__J8cPjeLxcgjfRhrXZZiO3s0N47x8bOBUlcE9J3cshp4)
