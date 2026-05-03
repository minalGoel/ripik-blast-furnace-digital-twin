# BF2 Blast Furnace Digital Twin — Data Map

## Overview

Data for BF2 (Blast Furnace #2) at JSL. Covers **January 2025 - March 2026** across multiple granularities from 5-minute sensor readings to daily aggregates. Total: **13 data sources, ~600+ unique parameters, ~485 temperature sensors**.

---

## 1. Target Variables (What We Optimize)

| Variable | Unit | Mean | Range | Optimize | Source |
|----------|------|------|-------|----------|--------|
| Production | MT/day | 4,175 | 1,700 - 4,608 | Maximize | Operational Params |
| Fuel Rate | kg/thm | 556 | 532 - 728 | Minimize | Operational Params |
| Coke Rate | kg/thm | 365 | 310 - 712 | Minimize | FTDM / Operational |
| PCI Rate | kg/thm | 179 | 0 - 214 | Maximize (substitutes coke) | FTDM / Operational |
| Hot Metal Si | % | varies | varies | Minimize variability (target: 0.4-0.7%) | Log Books (per cast) |
| Hot Metal S | % | varies | varies | Minimize | Log Books (per cast) |
| etaCO | % | varies | varies | Maximize (each +1% ≈ -8-10 kg/thm coke) | FTDM |
| Slag Rate | kg/thm | varies | varies | Minimize | Operational Params |

---

## 2. Controllable Parameters (~50 Operator Levers)

### 2.1 Blast Parameters (real-time, from FTDM, 5-min granularity)

| # | Parameter | Column Name | Unit | Mean | Range | Control Level |
|---|-----------|-------------|------|------|-------|---------------|
| 1 | Wind Volume | `CBV` | Nm3/min | 2,783 | 1,884 - 2,988 | Real-time |
| 2 | Hot Blast Temperature | `HBT (°C)` | °C | ~1,190 | varies | Real-time |
| 3 | Hot Blast Pressure | `HBP (Kg/Cm2)` | Kg/Cm2 | ~3.3 | varies | Real-time |
| 4 | O2 from ASU | `O2 ASU` | Nm3/hr | varies | varies | Real-time |
| 5 | O2 from VPSA 1 | `O2 VPSA 1` | Nm3/hr | varies | varies | Real-time |
| 6 | O2 from VPSA 2 | `O2 VPSA 2` | Nm3/hr | varies | varies | Real-time |
| 7 | Total O2 Enrichment | `O2 % (%/m3/Hr)` | % | varies | varies | Real-time |
| 8 | Steam Line 1 | `STEAM 1` | t/hr | varies | varies | Real-time |
| 9 | Steam Line 2 | `STEAM 2` | t/hr | varies | varies | Real-time |
| 10 | Total Steam | `STEAM` | t/hr | varies | varies | Real-time |
| 11 | PCI Flow | `PCI` | t/hr | varies | varies | Real-time |
| 12 | Moisture Injection | `Moist gm/Nm3` (Log Books) | gm/Nm3 | varies | varies | Real-time |

### 2.2 Burden Composition (shift-level, from Operational Params + Charging Report)

| # | Parameter | Source | Unit | Mean | Range | Control Level |
|---|-----------|--------|------|------|-------|---------------|
| 13 | Burden % — Sinter | Operational Params | % | 59.6 | 50-66 | Shift |
| 14 | Burden % — Pellet | Operational Params | % | 32.5 | 19-43 | Shift |
| 15 | Burden % — Iron Ore | Operational Params | % | 7.5 | 0-19 | Shift |
| 16 | Burden % — DriBriq | Operational Params | % | varies | varies | Shift |
| 17 | Nut Coke Rate | Operational Params | kg/thm | varies | varies | Shift |

### 2.3 Charging — Individual Hopper Weights (per batch, from Charging Report)

| # | Parameter | Column Name | Notes |
|---|-----------|-------------|-------|
| 18 | Coke Hopper 1 | `Coke 1` | Individual hopper weight |
| 19 | Coke Hopper 2 | `Coke 2` | |
| 20 | Coke Hopper 3 | `Coke 3` | |
| 21 | Sinter Hopper 1 | `Sinter 1` | |
| 22 | Sinter Hopper 2 | `Sinter 2` | |
| 23 | Sinter Hopper 3 | `Sinter 3` | |
| 24 | Pellet Hopper 1 | `Pellet 1` | |
| 25 | Pellet Hopper 2 | `Pellet 2` | |
| 26 | Manganese Ore | `Mn` | Flux/alloy addition |
| 27 | Limestone | `LS` | Flux |
| 28 | Quartzite | `QZ` | Flux |
| 29 | Iron Ore (Lump) | `Ore` | |
| 30 | Nut Coke | `NCoke` | Mixed with ore layers |

Charging Report has **Set/Act paired rows** — each batch has a target row and an actual row. Both are useful (set = intent, act = what actually went in).

### 2.4 BLT Distribution — Ring-by-Ring (per batch, from BLT Report)

| # | Parameter | Column Name | Notes |
|---|-----------|-------------|-------|
| 31 | Ring 1 | `R1` | Center ring |
| 32 | Ring 2 | `R2` | |
| 33 | Ring 3 | `R3` | |
| 34 | Ring 4 | `R4` | |
| 35 | Ring 5 | `R5` | |
| 36 | Ring 6 | `R6` | |
| 37 | Ring 7 | `R7` | |
| 38 | Ring 8 | `R8` | |
| 39 | Ring 9 | `R9` | |
| 40 | Ring 10 | `R10` | |
| 41 | Ring 11 | `R11` | Wall ring |
| 42 | Discharge Type | `Disc. Type` | |
| 43 | Charging Direction | `Chr. Dir.` | e.g. "Auto" |
| 44 | Dump Level | `Dump Lvl` | |
| 45 | Start Angle | `Start Ang.` | degrees |
| 46 | LMG Angle | `LMG Ang` | Lower Material Gate angle |

### 2.5 Casting Controls (per cast, from Log Books)

| # | Parameter | Column Name | Notes |
|---|-----------|-------------|-------|
| 47 | Cast House Selection | `CAST HOUSE` | Which cast house to use |
| 48 | Drill Bit Size | `DRILL BIT SIZE` | For opening tap hole |
| 49 | Tap Hole Length | `Length (m)` | Mud gun clay depth |
| 50 | Clay Ratio | `Clay Ratio` | Mud gun composition |
| 51 | Charge Rate | `NO.OF CHARGES / HR` (Log Books) | Charges per hour |

---

## 3. Leading Indicators (Raw Material Quality — Cannot Control, Must Adapt To)

These arrive as-is. The operator cannot change them but must adapt the controllable parameters to compensate.

### 3.1 Sinter Quality (Raw Material Analysis → "SINTER" sheet, 3x/day per shift)

| Property | Column | Unit | Mean | Std | r vs Production |
|----------|--------|------|------|-----|-----------------|
| Fe (Total) | `Fe (T)` | % | 52.54 | 0.68 | -0.358 |
| FeO | `FeO` | % | - | - | - |
| CaO | `CaO` | % | - | - | - |
| MgO | `MgO` | % | - | - | - |
| SiO2 | `SiO2` | % | 6.25 | 0.26 | +0.238 |
| Al2O3 | `Al2O3` | % | 3.20 | 0.13 | +0.368 |
| K2O (Alkali) | `K2O` | % | - | - | - |
| P | `P` | % | - | - | - |
| Available Lime | `Avl Lime` | % | - | - | - |
| Basicity (B2) | `Basicity` / `B2` | ratio | 2.04 | 0.06 | +0.147 |
| Al2O3/SiO2 Ratio | `Al2O3/SiO2` | ratio | - | - | - |
| MPS | `MPS` | mm | 16.33 | 0.32 | +0.167 |
| Size +40mm | `+40mm` | % | - | - | - |
| Size +25mm | `+25mm` | % | - | - | - |
| Size +10mm | `+10mm` | % | - | - | - |
| Size +5mm | `+5mm` | % | - | - | - |
| Size -5mm | `-5mm` | % | - | - | - |

Additional from separate file — **Sinter (RI & RDI).xlsx** (per shift):
| Property | Unit | Notes |
|----------|------|-------|
| RI (Reducibility Index) | % | Higher = easier to reduce |
| RDI (Reduction Degradation Index) | % | Lower = less degradation under load |

### 3.2 Coke Quality — JSPL In-House (Raw Material Analysis → "COKE JSPL" sheet, 3x/day)

| Property | Column | Unit | Mean | Std | r vs Production |
|----------|--------|------|------|-----|-----------------|
| Moisture | `Mois` | % | 3.71 | 0.51 | -0.100 |
| VM (Volatile Matter) | `VM` | % | - | - | - |
| ASH | `ASH` | % | 13.15 | 0.64 | +0.357 |
| FC (Fixed Carbon) | `FC` | % | 86.06 | 0.65 | -0.354 |
| CV (Calorific Value) | `CV` | % | - | - | - |
| MPS | `MPS` | mm | 52.30 | 1.42 | +0.041 |
| Screen +80mm | `+80mm` | % | - | - | - |
| Screen +75mm | `+75mm` | % | - | - | - |
| Screen +60mm | `+60mm` | % | - | - | - |
| Screen +50mm | `+50mm` | % | - | - | - |
| Screen +40mm | `+40mm` | % | - | - | - |
| Screen +30mm | `+30mm` | % | - | - | - |
| Screen +25mm | `+25mm` | % | - | - | - |
| Screen -25mm | `-25mm` | % | - | - | - |

### 3.3 Coke Quality — Purchased (Raw Material Analysis → "COKE PURC" sheet, 3x/day)

Same properties as JSPL Coke. Key differences:
| Property | Mean | Std | r vs Production |
|----------|------|-----|-----------------|
| ASH | 13.23 | 0.51 | +0.360 |
| FC | 85.93 | 0.51 | -0.359 |
| MPS | 46.53 | 0.96 | +0.260 |
| Moisture | 4.57 | 1.88 | -0.285 |

### 3.4 Coke Physical Properties (Coke Analysis CSR, CRI, M40 & M10.xlsx, per shift)

| Property | Unit | Mean | Std | r vs Production | Notes |
|----------|------|------|-----|-----------------|-------|
| **M40** | index | 85.78 | 1.22 | **+0.487** | Drum strength. **STRONGEST leading indicator** |
| **M10** | index | 6.26 | 0.40 | **-0.411** | Abrasion. Lower is better |
| CSR | index | 66.88 | 1.08 | +0.239 | Strength after Reaction |
| CRI | index | 23.45 | 0.73 | -0.202 | Reactivity Index |
| MPS (post-CSR) | mm | 52.48 | 2.38 | +0.366 | Post-reaction size |

### 3.5 Pellet Quality (Raw Material Analysis → "PELLET" sheet, 3x/day)

| Property | Column | Unit | Mean | Std | r vs Production |
|----------|--------|------|------|-----|-----------------|
| Fe (Total) | `Fe (T)` | % | 62.75 | 0.64 | +0.161 |
| SiO2 | `SiO2` | % | 4.55 | 0.49 | -0.113 |
| Al2O3 | `Al2O3` | % | 3.43 | 0.34 | -0.197 |
| CaO | `CaO` | % | - | - | - |
| MgO | `MgO` | % | - | - | - |
| P | `P` | % | - | - | - |
| LOI | `LOI` | % | - | - | - |
| Moisture | `Mois %` | % | 1.98 | 0.70 | -0.190 |
| MPS | `MPS` | mm | 11.58 | 0.13 | +0.262 |
| Size +15mm | `+15mm` | % | - | - | - |
| Size +10mm | `+10mm` | % | - | - | - |
| Size +8mm | `+8mm` | % | - | - | - |
| Size +5mm | `+5mm` | % | - | - | - |
| Size -5mm | `-5mm` | % | - | - | - |

### 3.6 Iron Ore Quality (Raw Material Analysis → "IRON" sheet, 3x/day)

| Property | Column | Unit | Mean | Std | r vs Production |
|----------|--------|------|------|-----|-----------------|
| Fe (Total) | `Fe (T)` | % | 64.48 | 1.62 | +0.152 |
| SiO2 | `SiO2` | % | 2.43 | 1.11 | -0.209 |
| Al2O3 | `Al2O3` | % | 2.01 | 0.58 | -0.249 |
| P | `P` | % | - | - | - |
| LOI | `LOI` | % | - | - | - |
| Moisture | `Mois %` | % | - | - | - |
| MPS | `MPS` | mm | - | - | - |
| Full size distribution | +40/+30/+10/-10/-5mm | % | - | - | - |

### 3.7 PCI Coal Quality (Raw Material Analysis → "PCI" sheet, 3x/day)

| Property | Column | Unit |
|----------|--------|------|
| Moisture | `MOIST` | % |
| VM | `VM` | % |
| ASH | `ASH` | % |
| FC | `FC` | % |
| CV | `CV` | % |
| Size +200 mesh | `+200 mesh` | % |
| Size -200 mesh | `-200 mesh` | % |
| Mill No. | `Mill No.` | identifier |
| Raw Coal Moisture | `RAW COAL MOI%` | % |

### 3.8 Nut Coke Quality (Raw Material Analysis → "NUT COKE" sheet, 3x/day)

| Property | Column | Unit |
|----------|--------|------|
| Moisture | `Mois` | % |
| VM | `VM` | % |
| ASH | `ASH` | % |
| FC | `FC` | % |
| CV | `CV` | % |
| Screen +25mm / +10mm / +6mm / -6mm | various | % |

### 3.9 Flux Quality (Raw Material Analysis, 3x/day)

**Limestone** ("LIME STONE" sheet):
| Property | Unit |
|----------|------|
| CaO, MgO, SiO2, Al2O3, K2O | % |
| Size +40/+30/+10/-10mm | % |

**Dolomite** ("DOLOMITE" sheet):
| Property | Unit |
|----------|------|
| CaO, MgO, SiO2, Moisture | % |
| Size +40/+30/+10/-10mm | % |

**Quartzite** ("QUARTZ" sheet):
| Property | Unit |
|----------|------|
| SiO2, Al2O3 | % |
| Size +40/+30/+10/-10mm | % |

### 3.10 Recirculated Materials (Raw Material Analysis)

**BF2 Return Fines**: Size +5mm / -5mm
**Coke Return Fines**: Size +25/+10/+6/-6mm + proximate analysis at two size fractions
**Flue Dust / Slurry Dust / Cast House Dust**: Fe, SiO2, Al2O3, CaO, MgO, K2O, Moisture, VM, ASH, FC, size analysis

---

## 4. Process Indicators (Furnace Response — Observable, Not Directly Controllable)

### 4.1 FTDM Sensor Data (66 columns, 5-minute intervals)

**Combustion & Flow:**
| Parameter | Column | Unit |
|-----------|--------|------|
| RAFT | `RAFT (°C)` | °C |
| Tuyere Velocity | `TUYERE VELOCITY` | m/s |
| PCI Rate | `PCI Rate (KG/THM)` | kg/thm |
| Coke Rate | `Coke Rate` | kg/thm |

**Top Gas:**
| Parameter | Column | Unit |
|-----------|--------|------|
| CO | `CO` | % |
| CO2 | `CO2` | % |
| H2 | `H2` | % |
| CO Utilization | `Top Gas CO Utilization (etaCO) (%)` | % |
| Top Temperature A | `TOP-A (°C)` | °C |
| Top Temperature B | `TOP-B (°C)` | °C |
| Top Temperature C | `TOP-C (°C)` | °C |
| Top Temperature D | `TOP-D (°C)` | °C |

**Pressure:**
| Parameter | Column | Unit |
|-----------|--------|------|
| Upper dP | `Upper dP` | Kg/Cm2 |
| Lower dP | `Lower dP` | Kg/Cm2 |
| Top Pressure | `Top pr` | Kg/Cm2 |
| CWI | `CWI` | index |

**Heat Load:**
| Parameter | Column | Unit |
|-----------|--------|------|
| Total | `Heat load Total` | - |
| Bosh | `Heat load Bosh` | - |
| Lower Stack | `Heat load Lower Stack` | - |
| Upper Stack | `Heat load Upper Stack` | - |
| Belly | `Heat Load Belly` | - |
| Middle | `Heat Load Middle` | - |

**Stave Temperatures (10 sensors, 2 rows x 5 levels):**
- Row A: `A1 (°C)` through `A5 (°C)`
- Row B: `B1 (°C)` through `B5 (°C)`

**Peripheral Temperatures (8 sensors, circumferential):**
- `Perif.A (°C)` through `Perif.H (°C)`

**Stock Level:**
- `Radar 1`, `Radar 2`

**Hearth Temperatures in FTDM (12 sensors, 4 quadrants x 3 depths):**
| Quadrant | 2000mm | 1650mm | 1300mm |
|----------|--------|--------|--------|
| A | `A1 (2000 mm) (°C)` | `A2(1650mm) (°C)` | `A3(1300 mm) (°C)` |
| B | `B1 (2000 mm) (°C)` | `B2(1650 mm) (°C)` | `B3(1300 mm) (°C)` |
| C | `C1 (2000 mm) (°C)` | `C2(1650mm) (°C)` | `C3(1300 mm) (°C)` |
| D | `D1 (2000 mm) (°C)` | `D2(1650mm) (°C)` | `D3(1300 mm) (°C)` |

Note: Hearth column naming is inconsistent (spaces around depth values vary). Normalize during ingestion.

### 4.2 Hearth & Wall Temperature Sensors (485 sensors, continuous, .xlsb files)

| Sensor Family | Tag Prefix | Count | Location | File |
|---------------|-----------|-------|----------|------|
| Bottom Level 0 | `B2 TE2023 1-37, 136-159` | 61 | Hearth bottom | Bottom temperatures |
| Bottom Level 1 | `B2 TE2023 38-74` | 37 | Hearth bottom | Bottom temperatures |
| Bottom Level 2&3 | `B2 TE2023 75-135` | 61 | Hearth bottom | Bottom temperatures |
| Wall Level 4 | `B2 TE2023 160-195` + `B2 TE2027 1-12` | 48 | Lower hearth wall | Wall temps part 1 |
| Wall Level 7 | `B2 TE2023 196-231` + `B2 TE2027 13-24` | 48 | Mid hearth wall | Wall temps part 1 |
| Wall Level 10 | `B2 TE2023 232-267` + `B2 TE2027 25-36` | 48 | Upper hearth wall | Wall temps part 1 |
| Wall Level 13 | `B2 TE2023 268-303` + `B2 TE2027 37-48` | 48 | Bosh wall | Wall temps part 2 |
| Wall Level 16 | `B2 TE2023 304-339` + `B2 TE2027 49-60` | 48 | Upper bosh wall | Wall temps part 2 |
| Skin Flow | `B2 TE2010 1A-3H` | 24 | Hearth shell exterior | Skin flow file |
| Refractory | `B2 TE2011 1A-7F` | 42 | Inside refractory | Skin flow file |
| Under Tuyere | `B2 TE2012 1-20` | 20 | Below tuyere level | Skin flow file |
| **TOTAL** | | **485** | | |

Sentinel values: `1372` = sensor overflow/fault, `-269` = sensor underflow/fault. Filter these during ingestion.

### 4.3 Log Book — Hourly Process Parameters (30 columns, hourly)

Additional parameters NOT in FTDM:
| Parameter | Column | Unit | Notes |
|-----------|--------|------|-------|
| Middle dP | `Middle Dp` | Kg/Cm2 | Not in FTDM |
| K Factor | `K Factor` | index | Permeability metric |
| PWI | `PWI` | index | Not in FTDM |
| Bosh Gas Volume | `Bosh Gas Valome` | Nm3/min | Note misspelling |
| Individual stack heat loads | `Upper Stack` / `Middle Stack` / `Lower Stack` / `Belly Stack` / `Bosh Stack` | - | More granular than FTDM |
| Uptake Avg Temp | `Uptake (Avg)` | °C | |
| Peripheral Avg Temp | `Peripherial (Avg)` | °C | Note misspelling |
| Gas Utilization | `Gas Utalization` | % | Note misspelling |
| Cumulative Charges | `Cumulative charges` | count | |

### 4.4 Log Book — Cast/Tap Data (per cast, ~8-12 casts/day)

**Hot Metal Analysis:**
| Property | Column | Unit |
|----------|--------|------|
| Metal Temperature | `METAL TEMP. DEG C` | °C |
| Carbon | `C %` | % |
| Manganese | `Mn %` | % |
| Silicon | `Si %` | % |
| Sulphur | `S %` | % |
| Phosphorus | `P %` | % |
| Titanium | `Ti %` | % |

**Slag Analysis:**
| Property | Column | Unit |
|----------|--------|------|
| SiO2 | `SiO2 %` | % |
| Al2O3 | `Al2O3 %` | % |
| CaO | `CaO %` | % |
| MgO | `MgO %` | % |
| FeO | `FeO %` | % |
| MnO | `MnO %` | % |
| K2O (Alkali) | `Alkali % (K2O)` | % |
| TiO2 | `TiO2 %` | % |
| S in Slag | `S %` | % |
| Basicity B2 | `B2` | ratio (CaO/SiO2) |
| Basicity B3 | `B3` | ratio |

**Casting Details:**
| Property | Column | Unit |
|----------|--------|------|
| Cast Number | `CAST NO.` | sequential |
| Cast House | `CAST HOUSE` | identifier |
| Drill Bit Size | `DRILL BIT SIZE` | mm |
| Tap Hole Length | `Length (m)` | m |
| Cast Open Time | `CAST OPEN (hrs.)` | timestamp |
| Slag Cut Time | `SLAG CUT (hrs.)` | timestamp |
| Cast Close Time | `CAST CLOSE (hrs.)` | timestamp |
| Cast Duration | `CAST DURATION (hrs.)` | hours |
| Slag Duration | `SLAG DURATION (hrs.)` | hours |
| Dry/Not Dry | `DRY/NOT DRY` | categorical |
| Slag Coverage | `Slag coverage in %` | % |

**Derived Ratios (in Log Books):**
| Ratio | Column | Notes |
|-------|--------|-------|
| %S in Slag / %S in Metal | column 29 | Desulphurization efficiency |
| %Mn in Metal / %MnO in Slag | column 30 | Mn partition |
| %Ti in Metal / %TiO2 in Slag | column 31 | Ti partition |

**Consumables (per cast):**
| Item | Column |
|------|--------|
| No. of Drill Bits | `No. of Dr/ Bit` |
| Pocking Rods | `Pocking Rods` |
| Lancing Pipes | `Lancing Pipes` |
| Mud Gun Clay | `Mud gun Clay` |
| Clay Ratio | `Clay Ratio` |

---

## 5. Data Sources — File Index

| # | File | Format | Granularity | Period | Size | Header Notes |
|---|------|--------|-------------|--------|------|-------------|
| 1 | BF2_Master_Analysis_Data.xlsx | .xlsx | Daily | Jan-Dec 2025 | 310 clean days | Clean headers, ready for pandas. Sheets: Master_Clean_310Days, All_365Days_Status, Correlation_Summary, Data_Dictionary |
| 2 | BF2 Operational Parameters.xlsx | .xlsx | Daily | Jan 2025 - Feb 2026 | 456 rows | Header row 1. Row 0 has "Burden%" group header over cols 16-19 |
| 3 | Furnace Parameter Data FTDM part 1.xlsx | .xlsx | 5-minute | **Jan 2025 only** | 8,924 rows x 66 cols | **header=13** (13 metadata rows). Created by Nishant Shrivastava |
| 4 | Furnace Parameter Data FTDM part 2.xlsx | .xlsx | 5-minute | **Jul 2025 only** | 8,921 rows x 66 cols | Same structure as part 1 |
| 5 | Furnace Parameter Data FTDM part 3.xlsx | .xlsx | 5-minute | **Jan 2026 only** | 8,927 rows x 66 cols | Same structure as part 1 |
| 6 | BLT Report Jan,25 to Dec,25.xlsx | .xlsx | Per batch (~15 min) | Jan-Dec 2025 | 125,876 rows x 20 cols | **header=2** (2 title rows). Sheets: Sheet1 only |
| 7 | Charging Report Jan,25 to Dec,25.xlsx | .xlsx | Per batch | Jan-Dec 2025 | 251,227 rows x 16 cols | **header=2**. **Set/Act paired rows** — each batch has target + actual. Sheet1 only |
| 8 | Log Books/ (14 monthly files) | .xlsx | Per cast + hourly | Jan 2025 - Feb 2026 | ~100 casts/month | **Complex multi-row merged headers** (rows 0-9). 32 sheets per file (MASTER COPY + daily). Dual-table layout: cols 0-39 = cast data, cols 40-69 = hourly ops |
| 9 | Raw Material Analysis/ (15 monthly files) | .xlsx | Per shift (3x/day) | Jan 2025 - Mar 2026 | ~90 rows/sheet/month | **header=2** (title + group headers). 15 sheets per file |
| 10 | Coke Analysis CSR, CRI, M40 & M10.xlsx | .xlsx | Per shift | Jan 2025 - Mar 2026 | ~1,100 rows | |
| 11 | Sinter (RI & RDI).xlsx | .xlsx | Per shift | Jan 2025 - Mar 2026 | varies | |
| 12 | Hearth and bottom temperatures/ (4 files) | **.xlsb** | Continuous | Jan 2025 - Mar 2026 | 485 sensor columns total | **Requires `engine='pyxlsb'`**. header=2. DateTime as Excel serial numbers. 10 sheets total |
| 13 | Ripik Data - JSL Coke.xlsx / Sinter.xlsx / Sizing report | .xlsx | Per image / daily | Mar 2026 | large | Camera-based CV sizing data |

### Critical FTDM Note
The 3 FTDM files cover **non-contiguous months** (Jan 2025, Jul 2025, Jan 2026), NOT a continuous time series. There is no 5-minute data for Feb-Jun 2025, Aug-Dec 2025, or Feb-Mar 2026 in these files.

---

## 6. Key Relationships

### 6.1 Strongest Drivers of Production (Pearson r, p < 0.001, from Master dataset)

```
Rank | Variable           | r      | R²     | Q-Spread (MT) | Interpretation
-----|-------------------|--------|--------|----------------|-------------------------------------------
 1   | Coke M40          | +0.487 | 0.238  | 503            | Better coke strength → more production
 2   | Wind Volume       | +0.446 | 0.199  | 62             | More blast → more throughput
 3   | Coke M10          | -0.411 | 0.169  | 400            | Less coke degradation → more production
 4   | Sinter Al2O3      | +0.368 | 0.135  | 364            | Likely confounded with time/vendor
 5   | Coke MPS (CSR)    | +0.366 | 0.134  | 237            | Larger post-reaction coke → better permeability
 6   | Purc. Coke ASH    | +0.360 | 0.129  | 401            | May be confounded — needs investigation
 7   | JSPL Coke ASH     | +0.357 | 0.128  | 276            | Same concern as above
 8   | Sinter Fe(T)      | -0.358 | 0.128  | 277            | Counter-intuitive — confounded with basicity/slag
```

### 6.2 Open Questions (correlations not yet computed)
- Correlations vs **Fuel Rate** (the cost target)
- Correlations vs **Hot Metal Si** (the quality target)
- Correlations vs **etaCO** (the efficiency target)
- Time-lagged correlations (raw material quality today → furnace response 4-8 hrs later)
- Multivariate relationships (interaction effects between inputs)

### 6.3 Fuel Rate Decomposition
- Fuel Rate = Coke Rate + PCI Rate
- Coke Rate (mean 365 kg/thm) is ~2x PCI Rate (mean 179 kg/thm)
- PCI is cheaper — maximizing PCI substitution reduces cost
- But PCI has limits: tuyere injection capacity, combustion efficiency, impact on RAFT

### 6.4 Operating Regimes
| Status | Days | Avg Production | Avg Fuel Rate | Description |
|--------|------|----------------|---------------|-------------|
| Clean | 310 | 4,175 MT | 556 kg/thm | Normal operations |
| Buffer | 30 | 4,019 MT | 561 kg/thm | Transition/unstable |
| Shutdown | 25 | 1,285 MT | 541 kg/thm | Planned/unplanned stops |

---

## 7. Causal Model

```
RAW MATERIALS (Leading)            CONTROLS (Operator)              PROCESS (Furnace)               OUTPUTS (Target)
========================           ==================               ================                ================

Sinter Quality ──────────┐          Burden Mix ──────────┐
  Fe, FeO, CaO, MgO,     │          (Sinter/Pellet/Ore/  │
  SiO2, Al2O3, K2O, P,   │           DriBriq %)           │
  RI, RDI, Size dist,    │                                │
  Basicity, MPS           │         Hopper Weights ───────┤
                          │          (Coke 1-3, Sinter 1-3 │
Coke Quality ────────────┤           Pellet 1-2, Mn, LS,  ├──→ Permeability ──────┐
  ASH, FC, VM, CV,       │           QZ, Ore, NCoke)      │     (dP, K factor,    │
  M40, M10, CSR, CRI,    │                                │      gas flow)         │
  MPS, Size dist,        │         BLT Distribution ──────┤                        │
  Moisture                │          (R1-R11, angles,      │                        ├──→ PRODUCTION
                          │           dump level)          │                        │     (MT/day)
Pellet Quality ──────────┤                                │     Thermal State ─────┤
  Fe, SiO2, Al2O3, CaO,  │         Blast Parameters ─────┤     (RAFT, heat load,  │
  MgO, P, LOI, Moisture, │          (Wind vol, HBT, HBP,  │      485 temps, stave, │
  Size dist               │           O2 enrich, Steam,    │      peripheral)       │
                          │           Moisture)            │                        ├──→ FUEL RATE
Iron Ore Quality ────────┤                                │     Chemistry ─────────┤     (kg/thm)
  Fe, SiO2, Al2O3, P,    │         PCI ──────────────────┤     (CO, CO2, H2,      │
  LOI, Moisture, Size     │                                │      etaCO, slag comp) │
                          │         Charge Rate ──────────┤                        ├──→ HM QUALITY
PCI Coal Quality ────────┤          (charges/hr)          │                        │     (Si%, S%, T)
  Moisture, VM, ASH,     │                                │     Hearth Health ─────┤
  FC, CV, Size            │         Casting Controls ─────┘     (wall/bottom temp,  │
                          │          (drill bit, clay,           HM/slag chemistry,  ├──→ SLAG RATE
Nut Coke Quality ────────┤           cast house, timing)        drainage pattern)   │     (kg/thm)
                          │                                                         │
Flux Quality ────────────┘                                                         └──→ CO2/thm
  LS: CaO, MgO, SiO2
  Dolomite: CaO, MgO
  Quartzite: SiO2
```

---

## 8. Data Quality & Parsing Notes

### Parsing Requirements by File Type

| Issue | Files Affected | Solution |
|-------|----------------|----------|
| Multi-row merged headers | Log Books, Raw Material Analysis | Read with `header=None`, manually assign column names from rows 6-9 (Log Books) or row 2 (Raw Materials) |
| 13 metadata rows before header | FTDM files | Use `header=13` or `skiprows=13` |
| 2 title rows before header | BLT Report, Charging Report | Use `header=2` |
| .xlsb binary format | Hearth temperature files | Use `pd.read_excel(file, engine='pyxlsb')`. Install `pyxlsb` |
| DateTime as Excel serial numbers | Hearth temperature files | Convert from serial to datetime after reading |
| Set/Act paired rows | Charging Report | Column `Set / Act` distinguishes target vs actual. Date/Batch only on Set row (NaN on Act row) |
| Dual-table layout | Log Books | Cols 0-39 = cast data (variable rows), Cols 40-69 = hourly data (24 rows). Must split during ingestion |
| Misspellings in column/sheet names | Various | `Bosh Gas Valome`, `Peripherial`, `Gas Utalization`, `Refrectory`, sheet `skin flow ` (trailing space) |
| Sensor fault values | Hearth temps | `1372` = overflow, `-269` = underflow. Filter during ingestion |
| Non-contiguous FTDM coverage | FTDM parts 1-3 | Only Jan 2025, Jul 2025, Jan 2026. Not continuous |

### Data Availability

| Source | Clean Days | Missing | Notes |
|--------|-----------|---------|-------|
| Master dataset | 310/365 | 55 (shutdown/buffer) | Best starting point for daily modeling |
| Coke M40/M10/CSR/CRI | 272-274/310 | 36-38 | Lab not tested on some days |
| Purchased coke | 288-294/310 | 16-22 | Days when purchased coke not used |
| Iron ore quality | 303/310 | 7 | Minor gaps |
| FTDM (5-min) | 3 months only | 12 months missing | Major gap — only Jan, Jul 2025 + Jan 2026 |
| Ripik CV data | Mar 1-15, 2026 only | All prior months | Newest addition |
| Hearth temps | Jan 2025 - Mar 2026 | TBD | Continuous but needs fault-value filtering |
