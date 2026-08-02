# Design System constraints

## Typography
- **Font Family:** `Inter` for UI elements, `JetBrains Mono` for code blocks and citations.
- **Scale:** 
  - H1: 24px, Semi-Bold, tracking-tight
  - H2: 20px, Medium
  - Body: 14px, Regular (Dense enterprise standard)
  - Caption: 12px, Medium, text-muted
- **Rhythm:** Line-height strictly 1.5 for body text, 1.2 for headings.

## Spacing & Grid
- **Scale:** 4px baseline (4, 8, 12, 16, 24, 32, 48, 64).
- **Grid:** 12-column layout for dashboard views. Max-width constraints on readable text (65ch) in the chat workspace.

## Corner Radius (Border Radius)
- **Buttons / Inputs:** 6px (Slightly rounded, firm enterprise feel).
- **Cards / Modals:** 8px.
- *Why:* Large border radii (16px+) feel too consumer-focused. Sharp corners (0px) feel dated. 6-8px is the modern SaaS sweet spot.

## Shadows & Elevation
- **Level 1 (Cards):** Extremely subtle, `0 1px 2px rgba(0,0,0,0.05)`, border `1px solid border-color`.
- **Level 2 (Dropdowns):** `0 4px 12px rgba(0,0,0,0.1)`.
- **Level 3 (Modals/Command Palette):** `0 20px 40px rgba(0,0,0,0.2)`.
- *Note:* In Dark Mode, rely on background color lightness (elevation) and 1px borders rather than heavy shadows.

## Color Palette (Linear / Vercel Aesthetic)
- **Background:** 
  - Light: `#FFFFFF`
  - Dark: `#0A0A0A`
- **Surface (Cards):**
  - Light: `#FAFAFA`
  - Dark: `#111111`
- **Primary Accent:** 
  - Blue/Purple gradient strictly for active states or AI generation indicators. Otherwise, keep it monochrome.
- **Text:** 
  - Primary: `#171717` / `#EDEDED`
  - Muted: `#737373` / `#A3A3A3`
- **Semantic:**
  - Success: `#059669`
  - Warning: `#D97706`
  - Error: `#DC2626`

## Core Components
- **Buttons:** Flat, borderless for secondary. High contrast (Black/White inverted) for primary.
- **Inputs:** 1px border, subtle focus ring (2px solid Accent).
- **Badges:** Small, 12px, subtle background tint based on status (e.g., Intent: Answerable).
- **Cards:** Strictly bounded by 1px borders. No floating disconnected content.
- **Tables:** Dense. 32px row height. 12px font size. Sticky headers.
- **Progress/Skeleton:** Pulse opacity, no sweeping gradient loaders (distracting).
- **Tooltips:** Instant appear (0 delay), black background, white text.

## Why this System?
It creates an environment where the data is the absolute focus. The UI steps back. Colors are reserved exclusively for status (Red = Fail) or actions (Primary = Submit). This reduces cognitive load over an 8-hour shift.
