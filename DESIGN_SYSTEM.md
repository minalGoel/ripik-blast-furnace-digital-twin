# Blast Furnace Digital Twin — Design System

## Identity: Industrial Zen

The aesthetic sits at the intersection of a Bloomberg terminal, a spacecraft control room, and a high-end audio interface. Dense with information, but never cluttered. Every pixel earns its place.

The blast furnace is a dark, violent, 1500°C reactor. The UI mirrors this: a dark canvas where data glows like molten metal breaking through darkness.

---

## Color System

### Foundation

| Token | Hex | Usage |
|-------|-----|-------|
| `--bg-primary` | `#0A0A0F` | App background. Near-black with a cool blue undertone. |
| `--bg-secondary` | `#12121A` | Card/panel backgrounds. Slightly lifted. |
| `--bg-tertiary` | `#1A1A25` | Nested containers, table rows, input fields. |
| `--bg-elevated` | `#222230` | Modals, popovers, dropdown menus. |
| `--border-subtle` | `#2A2A3A` | Card borders, dividers. Barely visible. |
| `--border-default` | `#3A3A4A` | Active borders, focused inputs. |

### Text

| Token | Hex | Usage |
|-------|-----|-------|
| `--text-primary` | `#E8E8ED` | Primary content. Slightly warm white. |
| `--text-secondary` | `#9898A8` | Labels, descriptions, secondary info. |
| `--text-tertiary` | `#5E5E70` | Placeholders, disabled text, timestamps. |
| `--text-inverse` | `#0A0A0F` | Text on bright backgrounds (badges, buttons). |

### Molten Palette (Data Visualization & Status)

These are the signature colors. They should feel like they emit light against the dark canvas.

| Token | Hex | Name | Usage |
|-------|-----|------|-------|
| `--molten-900` | `#FF4D1A` | Blast Orange | Critical alerts, max temperature, danger zones |
| `--molten-700` | `#FF7A33` | Hot Metal | High temperature, active warnings |
| `--molten-500` | `#FFAA4D` | Amber Glow | Elevated values, caution states |
| `--molten-300` | `#FFD699` | Warm Haze | Warm-range data in gradients |
| `--slag-500` | `#C49A6C` | Slag Tan | Slag-related data, secondary warm accent |

| Token | Hex | Name | Usage |
|-------|-----|------|-------|
| `--gas-900` | `#2D7DD2` | Blast Blue | Gas flow, pressure data, primary accent |
| `--gas-700` | `#4A9AE8` | Tuyere Blue | Interactive elements, links, selected states |
| `--gas-500` | `#6DB5F5` | Cool Stream | Secondary charts, info badges |
| `--gas-300` | `#A3D1FA` | Mist | Subtle highlights, ghost-state overlay |

| Token | Hex | Name | Usage |
|-------|-----|------|-------|
| `--stable-500` | `#2ECC71` | Iron Green | Good/stable state, targets met, FSI high zone |
| `--stable-300` | `#7DDFAA` | Pale Green | Success badges, positive trends |

| Token | Hex | Name | Usage |
|-------|-----|------|-------|
| `--carbon-500` | `#8B5CF6` | Carbon Violet | CO2/emissions data, carbon tracking module |
| `--carbon-300` | `#B794F6` | Light Violet | Emission chart accents |

### Semantic Status Colors

| Token | Hex | Usage |
|-------|-----|-------|
| `--status-critical` | `#FF4D1A` | Same as molten-900. Alarm, immediate action needed. |
| `--status-warning` | `#FFAA4D` | Same as molten-500. Caution, drifting from target. |
| `--status-good` | `#2ECC71` | Same as stable-500. On target, healthy. |
| `--status-info` | `#4A9AE8` | Same as gas-700. Informational, neutral highlight. |
| `--status-muted` | `#5E5E70` | Inactive, disabled, no data. |

### Heatmap Gradient (for furnace/hearth thermal visualization)

```
Cold → Hot:
#1A1A25 → #2D7DD2 → #4A9AE8 → #2ECC71 → #FFAA4D → #FF7A33 → #FF4D1A → #FF1A1A
(no data)  (cool)    (normal)   (target)   (warm)     (hot)     (critical) (danger)
```

### Ghost State (What-If / Simulation Mode)

When the UI enters simulation mode, the entire color system shifts:
- All `--molten-*` colors become `--gas-300` (#A3D1FA) at 60% opacity
- Background gets a subtle blue tint: `--bg-primary` → `#0A0E14`
- A persistent "SIMULATION" badge pulses gently in the top bar
- All data labels get a "(projected)" suffix

---

## Typography

### Font Stack

```css
--font-data:    'JetBrains Mono', 'Fira Code', 'SF Mono', monospace;
--font-ui:      'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
```

- **Monospace (`--font-data`)** for all numerical values, KPIs, sensor readings, timestamps, code. Numbers must align vertically in tables and tickers.
- **Sans-serif (`--font-ui`)** for labels, headings, descriptions, natural language feed, navigation.

### Scale

| Token | Size | Weight | Line Height | Usage |
|-------|------|--------|-------------|-------|
| `--text-display` | 36px | 700 | 1.1 | FSI score, hero numbers |
| `--text-h1` | 24px | 600 | 1.2 | Module titles |
| `--text-h2` | 18px | 600 | 1.3 | Section headings, card titles |
| `--text-h3` | 15px | 500 | 1.4 | Subsection headings |
| `--text-body` | 14px | 400 | 1.5 | Default body text, descriptions |
| `--text-data` | 14px | 500 | 1.2 | Sensor values, table data (monospace) |
| `--text-data-lg` | 20px | 600 | 1.1 | KPI values, prominent numbers (monospace) |
| `--text-data-xl` | 28px | 700 | 1.0 | Hero KPI callouts (monospace) |
| `--text-caption` | 12px | 400 | 1.4 | Timestamps, units, footnotes |
| `--text-badge` | 11px | 600 | 1.0 | Status badges, tags (uppercase) |

### Number Formatting Rules
- Always use monospace for numbers
- Temperatures: `1,482°C` (comma-separated, degree symbol, unit)
- Percentages: `44.2%` (one decimal unless precision demands more)
- Rates: `485 kg/thm` (space before unit)
- Money: `₹45.2 Cr` or `₹1.2 lakh/day`
- Trends: `▲ 2.3%` / `▼ 1.1%` (arrow + value, colored green/red)

---

## Spacing & Layout

### Grid
- Base unit: `4px`
- Content max-width: `1440px`
- Sidebar width: `260px` (collapsible to `64px` icon-only)
- Panel padding: `20px`
- Card padding: `16px`
- Gap between cards: `12px`

### Layout Zones (desktop, 1440px+)

```
┌──────────────────────────────────────────────────────────┐
│  Top Bar: FSI + Module Nav + Alerts + Time              │
├────────┬─────────────────────────────────────────────────┤
│        │                                                 │
│  Side  │  Main Canvas                                    │
│  Nav   │  (Module-specific content)                      │
│        │                                                 │
│  64px  │                                                 │
│  icons │                                                 │
│        │                                                 │
├────────┴──────────────────────────────┬──────────────────┤
│                                       │  Event Feed      │
│                                       │  (collapsible)   │
│                                       │  320px           │
└───────────────────────────────────────┴──────────────────┘
```

The event feed (natural language furnace narration) is a persistent right panel, collapsible. It's the furnace talking to you.

### Responsive Behavior
- **1440px+**: Full layout as above
- **1024-1439px**: Sidebar collapses to icons. Event feed becomes a bottom drawer.
- **768-1023px (tablet)**: Single column. FSI + KPI bar stays fixed at top. Modules stack vertically.
- **<768px (mobile)**: FSI + critical alerts only. "Tap to expand" for details. Primary use case: receiving push alerts and checking status, not deep analysis.

---

## Components

### KPI Card

```
┌─────────────────────────┐
│  Coke Rate          ▲   │  ← label (--text-caption, --text-secondary)
│  485 kg/thm             │  ← value (--text-data-lg, --text-primary, monospace)
│  ▼ 3.2% vs yesterday    │  ← trend (--text-caption, colored by direction)
│  ████████░░  target: 475 │  ← progress bar toward target
└─────────────────────────┘
```

- Background: `--bg-secondary`
- Border: `--border-subtle`, 1px, rounded 8px
- Left accent bar (4px wide) colored by status: green (on target), amber (drifting), red (off target)
- Hover: border becomes `--border-default`, subtle elevation

### FSI Display (The Centerpiece)

```
         ┌───────────┐
         │           │
         │    74     │  ← --text-display, color interpolated from gradient
         │           │
         └───────────┘
     ▼ from 78 (2h ago)

  [thermal ██] [perm ██] [gas ██] [hearth ██] [input ██]
     18/20      15/20     12/20     16/20       13/20
```

- Circular gauge with arc from 0-100
- Color interpolates: 0-30 red → 30-60 amber → 60-80 green → 80-100 bright green
- Below: component breakdown as mini horizontal bars
- Click any component to navigate to relevant module

### Recommendation Card

```
┌─ ● RECOMMENDATION ──────────────────────────────────────┐
│                                                          │
│  Reduce ore/coke ratio by 0.02 for next 3 charges       │  ← action (--text-h3, --text-primary)
│                                                          │
│  WHY                                                     │
│  Si trending up (0.72% → 0.85%) driven by RAFT           │
│  increase from coke moisture drop (8.2% → 6.8%)          │  ← explanation (--text-body, --text-secondary)
│                                                          │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────┐       │
│  │ Si: -0.08 │  │ Conf: 87% │  │ Value: ₹1.2L/day │       │  ← impact chips
│  └──────────┘  └──────────┘  └──────────────────┘       │
│                                                          │
│  [ Accept ]  [ Dismiss ]  [ Explain More ]               │  ← actions
└──────────────────────────────────────────────────────────┘
```

- Left border: 4px `--status-info` (blue) for recommendations, `--status-warning` for urgent
- Impact chips: small rounded rectangles with icon + value
- "Explain More" opens an expanded causal chain view

### Event Feed Item

```
14:32  ●  Gas utilization dropped to 44.2%                 
          Likely cause: center-heavy charging (last 3 cycles)
          Suggested: widen ore distribution to rings 8-10    
          ──────────────────
          Related: [Si Prediction] [Burden Calculator]      
```

- Timestamp in `--text-tertiary`, monospace
- Dot colored by severity (red/amber/blue/green)
- First line bold, subsequent lines `--text-secondary`
- Related module links as small clickable chips

### Data Table

```
┌──────────┬──────────┬──────────┬──────────┬─────────┐
│ Time     │ HM Temp  │ Si%      │ S%       │ Slag B2 │  ← header: --text-caption, uppercase, --text-tertiary
├──────────┼──────────┼──────────┼──────────┼─────────┤
│ 14:30    │ 1,482°C  │ 0.72     │ 0.032    │ 1.08    │  ← data: --text-data, monospace
│ 12:15    │ 1,491°C  │ 0.68     │ 0.029    │ 1.12    │
│ 09:45    │ 1,476°C  │ 0.81 ●   │ 0.035    │ 1.05    │  ← ● = out of spec indicator
└──────────┴──────────┴──────────┴──────────┴─────────┘
```

- Alternating row backgrounds: `--bg-secondary` / `--bg-tertiary`
- Out-of-spec values highlighted with colored dot + subtle row tint
- Numbers right-aligned, monospace, vertically aligned
- Sortable columns with subtle arrow indicators

### Heatmap (Hearth / Wall)

- Uses the full thermal gradient (blue → green → amber → red)
- Thermocouple positions shown as small circles with value labels on hover
- Zone labels around the perimeter
- Timestamp slider at bottom to scrub through time
- "Play" button for time-lapse animation

### Chart Defaults

**Time Series:**
- Dark background (`--bg-secondary`)
- Grid lines: `--border-subtle`, dashed, very subtle
- Line width: 2px
- Area fill: same color at 10% opacity
- Target/spec bands: horizontal zone filled with `--stable-500` at 5% opacity
- Crosshair on hover with value tooltip
- Axis labels: `--text-caption`, `--text-tertiary`

**Spec Band Visualization:**
```
           ┌─── Upper spec (dashed red) ───────
███████████│████████████████████████████████████  ← danger zone (red 5% fill)
           ├─── Upper target (dashed amber) ───
           │                                      ← caution zone (amber 5% fill)  
           ├─── Golden range ──────────────────
           │    (green 5% fill)                   ← optimal zone
           ├───────────────────────────────────
           │                                      ← caution zone  
           ├─── Lower target (dashed amber) ───
███████████│████████████████████████████████████  ← danger zone
           └─── Lower spec (dashed red) ───────
```

---

## Iconography

Use [Lucide Icons](https://lucide.dev/) — clean, consistent, 24px default.

| Concept | Icon | Notes |
|---------|------|-------|
| Furnace Pulse | `Activity` | |
| Raw Materials | `Layers` | Stacked layers = burden |
| Decision Engine | `Brain` | |
| Hearth Health | `Shield` | Protection/safety feel |
| Operations | `ClipboardList` | |
| Carbon | `Leaf` | |
| Temperature | `Thermometer` | |
| Pressure | `Gauge` | |
| Alert: Critical | `AlertTriangle` | Filled, `--status-critical` |
| Alert: Warning | `AlertCircle` | `--status-warning` |
| Trend Up | `TrendingUp` | Colored contextually (green if good, red if bad) |
| Trend Down | `TrendingDown` | Colored contextually |
| Simulation Mode | `FlaskConical` | |
| Time/History | `Clock` | |
| Settings | `Settings` | |

---

## Motion & Animation

### Principles
- **Purposeful only.** Animation communicates state change, not decoration.
- **Fast.** Most transitions: 150ms ease-out. Nothing over 300ms.
- **No bounce, no overshoot.** This is an industrial tool, not a consumer app.

### Specific Animations

| Element | Animation | Duration | Easing |
|---------|-----------|----------|--------|
| Card hover elevation | translateY(-1px) + shadow | 150ms | ease-out |
| Panel open/collapse | height + opacity | 200ms | ease-in-out |
| KPI value change | Counter rolls to new number | 300ms | ease-out |
| Alert entrance | Slide in from right + fade | 200ms | ease-out |
| Heatmap color transition | Color interpolation | 500ms | linear |
| FSI gauge needle | Rotate to new position | 400ms | ease-in-out |
| Ghost state toggle | Full UI color shift | 300ms | ease-in-out |
| Chart data update | Line morph to new points | 200ms | ease-out |

### Heartbeat Pulse
The FSI circle has a subtle, slow breathing animation (opacity 0.8 → 1.0, 3s cycle) when the furnace is in a stable state. When FSI drops below 50, the pulse quickens (1.5s cycle). Below 30, it becomes a steady glow with no pulse (constant attention needed — no gentle rhythms).

---

## Furnace Visualization Spec

The furnace cross-section is the signature visual. It should feel like looking at an X-ray of a living reactor.

### Structure (top to bottom)

```
     ╱ ════════════ ╲          ← Throat (stock line, top gas exit)
    ╱                ╲
   │                  │        ← Shaft (burden descent, reduction zone)
   │                  │
   │                  │
    ╲                ╱
     ╲══════════════╱          ← Belly
      ╲            ╱
       ╲──────────╱            ← Bosh
       │ ○ ○ ○ ○ │            ← Tuyere level (circles = tuyeres)
       │          │
       │  HEARTH  │            ← Hearth (molten iron + slag)
       ╚══════════╝            ← Hearth bottom
```

### Rendering Rules
- Outer shell: subtle gray outline (`--border-default`)
- Interior filled with heatmap gradient based on nearest thermocouple data
- Tuyeres: small circles, colored by individual blast parameters
- Burden layers (if charging data available): subtle horizontal striations descending through shaft
- Molten zone in hearth: animated liquid surface with gentle wave motion (very subtle)
- Tap holes: marked on hearth wall, highlighted when active cast is in progress

### Interactive Behavior
- Hover any zone → tooltip with zone name, avg temp, key parameter
- Click zone → navigate to detailed view for that zone
- Click tuyere → individual tuyere parameter popup
- Zoom: scroll to zoom into any region
- The entire furnace visualization is a D3.js SVG, not a static image

---

## Shadows & Elevation

Minimal. On a dark background, shadows are nearly invisible. Use border luminosity instead.

| Level | Usage | Implementation |
|-------|-------|----------------|
| 0 | Default cards | 1px border `--border-subtle` |
| 1 | Hovered cards, active panels | 1px border `--border-default` |
| 2 | Modals, dropdowns | 1px border `--border-default` + `box-shadow: 0 8px 32px rgba(0,0,0,0.5)` |
| 3 | Critical alerts overlay | 1px border `--status-critical` at 50% opacity + glow: `box-shadow: 0 0 20px rgba(255,77,26,0.15)` |

---

## Tailwind Config (starter)

```js
// tailwind.config.js
module.exports = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#0A0A0F',
          secondary: '#12121A',
          tertiary: '#1A1A25',
          elevated: '#222230',
        },
        border: {
          subtle: '#2A2A3A',
          default: '#3A3A4A',
        },
        text: {
          primary: '#E8E8ED',
          secondary: '#9898A8',
          tertiary: '#5E5E70',
        },
        molten: {
          300: '#FFD699',
          500: '#FFAA4D',
          700: '#FF7A33',
          900: '#FF4D1A',
        },
        gas: {
          300: '#A3D1FA',
          500: '#6DB5F5',
          700: '#4A9AE8',
          900: '#2D7DD2',
        },
        stable: {
          300: '#7DDFAA',
          500: '#2ECC71',
        },
        slag: {
          500: '#C49A6C',
        },
        carbon: {
          300: '#B794F6',
          500: '#8B5CF6',
        },
      },
      fontFamily: {
        data: ['JetBrains Mono', 'Fira Code', 'SF Mono', 'monospace'],
        ui: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      fontSize: {
        'display': ['36px', { lineHeight: '1.1', fontWeight: '700' }],
        'data-xl': ['28px', { lineHeight: '1.0', fontWeight: '700' }],
        'data-lg': ['20px', { lineHeight: '1.1', fontWeight: '600' }],
        'data': ['14px', { lineHeight: '1.2', fontWeight: '500' }],
        'caption': ['12px', { lineHeight: '1.4', fontWeight: '400' }],
        'badge': ['11px', { lineHeight: '1.0', fontWeight: '600' }],
      },
      borderRadius: {
        'card': '8px',
        'chip': '6px',
        'badge': '4px',
      },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'pulse-alert': 'pulse 1.5s ease-in-out infinite',
      },
    },
  },
}
```

---

## Accessibility Notes

- All color-coded status information has a secondary indicator (icon, label, or pattern) — never color alone
- Minimum contrast ratio: 4.5:1 for body text, 3:1 for large text (all dark-theme colors above meet this)
- Focus rings: 2px `--gas-700` outline on all interactive elements
- Screen reader labels on all icon-only buttons
- Heatmaps include a text-mode alternative (table of values)
- Keyboard navigable: Tab through cards, Enter to drill in, Escape to back out
