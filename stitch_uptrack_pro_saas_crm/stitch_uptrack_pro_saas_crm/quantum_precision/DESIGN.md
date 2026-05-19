---
name: Quantum Precision
colors:
  surface: '#0c1324'
  surface-dim: '#0c1324'
  surface-bright: '#33394c'
  surface-container-lowest: '#070d1f'
  surface-container-low: '#151b2d'
  surface-container: '#191f31'
  surface-container-high: '#23293c'
  surface-container-highest: '#2e3447'
  on-surface: '#dce1fb'
  on-surface-variant: '#b9cacb'
  inverse-surface: '#dce1fb'
  inverse-on-surface: '#2a3043'
  outline: '#849495'
  outline-variant: '#3a494b'
  surface-tint: '#00dbe7'
  primary: '#e1fdff'
  on-primary: '#00363a'
  primary-container: '#00f2ff'
  on-primary-container: '#006a71'
  inverse-primary: '#00696f'
  secondary: '#d1bcff'
  on-secondary: '#3c0090'
  secondary-container: '#7000ff'
  on-secondary-container: '#ddcdff'
  tertiary: '#fff5fc'
  on-tertiary: '#520071'
  tertiary-container: '#f5ceff'
  on-tertiary-container: '#9b00d2'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#74f5ff'
  primary-fixed-dim: '#00dbe7'
  on-primary-fixed: '#002022'
  on-primary-fixed-variant: '#004f54'
  secondary-fixed: '#e9ddff'
  secondary-fixed-dim: '#d1bcff'
  on-secondary-fixed: '#23005b'
  on-secondary-fixed-variant: '#5700c9'
  tertiary-fixed: '#f8d8ff'
  tertiary-fixed-dim: '#ecb2ff'
  on-tertiary-fixed: '#320047'
  on-tertiary-fixed-variant: '#74009f'
  background: '#0c1324'
  on-background: '#dce1fb'
  surface-variant: '#2e3447'
typography:
  display-lg:
    fontFamily: Geist
    fontSize: 64px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.04em
  headline-lg:
    fontFamily: Geist
    fontSize: 32px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  headline-lg-mobile:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.2'
  headline-md:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '500'
    lineHeight: '1.3'
  body-lg:
    fontFamily: Geist
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
  body-md:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
  label-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1.0'
    letterSpacing: 0.05em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 48px
  container-max: 1440px
---

## Brand & Style
The design system is engineered for high-performance SaaS environments, evoking an atmosphere of elite technical capability and "investor-ready" sophistication. The aesthetic sits at the intersection of **Glassmorphism** and **High-Contrast Dark Mode**, drawing inspiration from industry leaders like Linear and Vercel.

The visual narrative centers on "Luminous Depth"—where the interface feels like a high-end physical console. It utilizes deep, ink-like backgrounds contrasted against vibrant, neon-gas accents. Every element is designed to feel lightweight yet structurally sound, using translucency to maintain a sense of spatial hierarchy. The emotional response is one of absolute control, precision, and futuristic reliability.

## Colors
The palette is rooted in a "Deep Space" foundation. The primary background uses a rich, near-black slate to provide maximum contrast for neon elements. 

- **Primary (Electric Cyan):** Used for critical actions, active states, and primary data focal points.
- **Secondary/Tertiary (Vivid Violet & Magenta):** Reserved for data visualization gradients, hover states, and premium feature highlights.
- **Glass Surfaces:** Utilizes semi-transparent slates with `backdrop-filter: blur(12px)` to create layered depth without cluttering the visual field.
- **Functional Colors:** Success (Emerald), Warning (Amber), and Error (Rose) should be desaturated but luminous to match the neon aesthetic.

## Typography
The system utilizes **Geist** for its technical precision and minimalist footprint. It provides the "developer-centric" look essential for modern SaaS. 

- **Headlines:** Use tight letter-spacing and heavy weights to create a sense of authority. 
- **Data Labels:** Use **JetBrains Mono** (monospaced) for numerical data, status chips, and code snippets to reinforce the "Pro" tool aesthetic.
- **Hierarchy:** Maintain clear contrast between labels (all-caps mono) and body text (sans-serif) to assist in quick scanning of complex dashboards.

## Layout & Spacing
This design system employs a **Fluid-Fixed Hybrid** grid. Sidebars and navigation are fixed-width to ensure tool accessibility, while main content areas use a 12-column fluid grid.

- **The 4px Rule:** All spacing increments must be multiples of 4px (4, 8, 12, 16, 24, 32, 48, 64).
- **Density:** High-density layouts are preferred for data-heavy views. Use 8px padding for table cells and 16px for card interiors.
- **Negative Space:** Use generous 48px+ margins between major logical sections to prevent the glass surfaces from feeling visually overwhelming.

## Elevation & Depth
Depth is not communicated through traditional drop shadows, but through **Tonal Translucency** and **Inner Glows**.

1.  **Level 0 (Base):** The #020617 background.
2.  **Level 1 (Cards/Panels):** `rgba(15, 23, 42, 0.6)` with a 1px border of `rgba(255, 255, 255, 0.1)`.
3.  **Level 2 (Modals/Popovers):** Higher blur (20px) and a subtle primary-colored top-border "light leak."
4.  **Glows:** Primary buttons and active states should utilize a `box-shadow` with a high blur radius (20px+) and low opacity (0.3) in the primary color to simulate a neon emission.

## Shapes
The shape language is "Technical Softness." We use **Soft (0.25rem)** corners to maintain a professional, sharp edge while avoiding the aggressive nature of 90-degree angles.

- **Buttons & Inputs:** 4px (rounded-sm/md).
- **Cards & Large Containers:** 8px (rounded-lg).
- **Status Pills:** Fully rounded (pill) to distinguish them from interactive buttons.

## Components

### Buttons
- **Primary:** Gradient fill (Primary to Secondary), white text, with a subtle outer glow on hover.
- **Ghost:** 1px border `rgba(255,255,255,0.1)`, transitioning to a solid border on hover.

### Glass Cards
- All cards must feature `backdrop-filter: blur(12px)`. 
- Borders are 1px solid, using a linear gradient from `top-left: rgba(255,255,255,0.15)` to `bottom-right: rgba(255,255,255,0.02)`.

### Input Fields
- Dark, recessed background.
- On focus, the border color shifts to the Primary Cyan with a 2px outer glow.
- Labels are always positioned above the field in **label-sm** (Monospace).

### Data Tables
- No vertical borders.
- Horizontal borders use thin, low-opacity lines.
- Hover states on rows use a subtle lateral light-leak effect from the left edge.

### Chips & Badges
- Small, uppercase monospaced text.
- Backgrounds are low-opacity versions of the status color (e.g., Success is 10% Emerald fill with 100% Emerald text).