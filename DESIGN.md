---
name: ASAPIO Spend Lens
description: Executive procurement intelligence UI for SAP S/4HANA spend governance.
colors:
  brand-navy: "#0b1f3c"
  brand-navy-2: "#15325b"
  page-bg: "#f5f7fa"
  surface: "#ffffff"
  border-subtle: "#e4e7ec"
  text-strong: "#101828"
  text-body: "#344054"
  text-muted: "#667085"
  info-blue: "#3182ce"
  success-green: "#38a169"
  accent-purple: "#805ad5"
typography:
  display:
    fontFamily: "'72', 'SAP-icons', Arial, sans-serif"
    fontSize: "2rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.5px"
  title:
    fontFamily: "'72', 'SAP-icons', Arial, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: "'72', 'SAP-icons', Arial, sans-serif"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "'72', 'SAP-icons', Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: "8px"
  md: "10px"
  lg: "12px"
spacing:
  xs: "6px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  panel-surface:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
  panel-heading:
    textColor: "{colors.text-strong}"
    typography: "{typography.title}"
  button-transparent:
    textColor: "{colors.text-body}"
    typography: "{typography.label}"
  kpi-tile:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lg}"
    padding: "{spacing.md}"
  filter-label:
    textColor: "{colors.text-muted}"
    typography: "{typography.label}"
---

# Design System: ASAPIO Spend Lens

## 1. Overview

**Creative North Star: "Executive Evidence Console"**

This UI system is built for procurement leadership in decision-heavy contexts where speed and trust matter more than visual novelty. The visual language favors clean surfaces, high legibility, and restrained hierarchy that keeps metrics, trends, and drilldowns coherent under pressure.

The system avoids decorative dashboard tropes and keeps attention on ranked signals, threshold status, and traceable source data. Interaction patterns should remain consistent across dashboard and detail views so users can move from KPI signal to document evidence without relearning controls.

Key characteristics:
- Evidence-first composition, summary and detail always connected.
- Neutral, high-trust surfaces with controlled accent usage.
- Dense but readable data layouts for executive scanning.
- Stable interaction model across all KPI views.

## 2. Colors

The palette is restrained and operational: deep brand navy for shell identity, neutral surfaces for data, and limited semantic accents for status and emphasis.

### Primary
- **Brand Navy** (#0b1f3c): Header identity and top-level frame anchoring.
- **Deep Marine** (#15325b): Gradient pair for shell depth and separation.

### Secondary
- **Information Blue** (#3182ce): Informational highlights, links, and neutral-positive guidance.

### Tertiary
- **Support Purple** (#805ad5): Limited accent in non-critical helper contexts only.

### Neutral
- **Page Gray** (#f5f7fa): Main application canvas background.
- **Surface White** (#ffffff): Panels, tiles, cards, and table containers.
- **Subtle Border** (#e4e7ec): Panel edges and low-contrast separators.
- **Strong Text** (#101828): Headings and key labels.
- **Body Text** (#344054): Main readable text in forms and tables.
- **Muted Text** (#667085): Secondary labels and helper copy.

### Named Rules
**The Trust Surface Rule.** Core data surfaces remain neutral; accent colors highlight meaning, not decoration.

## 3. Typography

**Display Font:** '72', 'SAP-icons', Arial, sans-serif  
**Body Font:** '72', 'SAP-icons', Arial, sans-serif  
**Label/Mono Font:** '72', 'SAP-icons', Arial, sans-serif

**Character:** Enterprise-native, concise, and highly legible. Typography should prioritize clarity in data-rich panels and avoid stylistic flourishes.

### Hierarchy
- **Display** (700, 2rem, 1.2): Primary dashboard and section anchors.
- **Headline** (600, 1.25rem, 1.3): Panel-level emphasis where needed.
- **Title** (600, 1rem, 1.3): Toolbar titles, table headers, and tile headers.
- **Body** (400, 13px, 1.5): Primary content, table values, and explanatory text.
- **Label** (500, 12px, 1.4): Form labels, compact metadata, and control annotations.

### Named Rules
**The Scan-First Rule.** Typography supports rapid scanning first, expressive styling second.

## 4. Elevation

Elevation is subtle and structural. Panels and tiles use low-contrast shadows to separate layers while preserving an enterprise-flat feel. Depth should reinforce grouping and interaction affordance, not create ornamental visual drama.

### Shadow Vocabulary
- **Card Shadow** (`0 4px 16px rgba(0,0,0,0.06)`): Primary panel and tile lift on the dashboard.
- **Light Surface Shadow** (`0 1px 6px rgba(0,0,0,0.04)`): Dynamic header separation from content.

### Named Rules
**The Flat-by-Default Rule.** Surfaces stay visually calm; stronger elevation is reserved for interaction and section boundaries.

## 5. Components

### Buttons
- **Shape:** Rounded compact controls (10px to 12px depending on host control).
- **Primary behavior:** Transparent toolbar actions with icon-led affordance for operational actions.
- **Hover and focus:** Contrast lift through background and border context inherited from SAPUI5 themes.
- **Usage intent:** Keep action bars compact and predictable for repeated executive workflows.

### Cards and Panels
- **Corner style:** 12px radius across dashboard panel surfaces.
- **Background:** White surfaces on a light gray page background.
- **Shadow strategy:** Low elevation to separate stacked analytical modules.
- **Border:** Subtle border token for panel framing.
- **Internal padding:** 16px to 24px depending on panel density.

### Inputs and Filters
- **Style:** Compact enterprise controls with clear labels and dense horizontal composition.
- **Focus behavior:** Theme-native focus states, no custom glow effects.
- **Form rhythm:** 6px to 16px spacing cadence across filter bars and settings forms.

### Navigation
- **Shell:** Dark brand-gradient tool header with high-contrast text and icon actions.
- **Sidebar:** Utility-first navigation model, route clarity over decorative treatment.
- **State model:** Selected route should always be explicit and persistent.

### Data Tables and Ranking Blocks
- **Style:** Full-width responsive tables with auto pop-in behavior for smaller screens.
- **Priority:** Rank, share, and net spend stay visible as high-importance columns.
- **Interaction:** Row-level navigation for drilldown to evidence views.

## 6. Do's and Don'ts

### Do:
- **Do** keep all KPI, trend, and ranking visuals filter-consistent.
- **Do** use neutral surfaces and subtle borders to preserve trust and readability.
- **Do** prioritize ranked outliers, monthly trend continuity, and threshold visibility.
- **Do** use consistent panel and table patterns across dashboard and KPI detail views.
- **Do** preserve responsive behavior through flex wrapping and container-constrained charts.

### Don't:
- **Don't** use flashy BI demo aesthetics or decorative chart overload.
- **Don't** add consumer-style gamified elements in executive procurement views.
- **Don't** break filter integrity between KPI cards, charts, and drilldown tables.
- **Don't** rely on color alone for status meaning.
- **Don't** introduce ornamental UI effects such as gradient text, side-stripe card accents, or glassmorphism defaults.
