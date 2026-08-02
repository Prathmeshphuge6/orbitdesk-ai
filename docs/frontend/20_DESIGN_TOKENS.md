# Design Tokens

Design tokens are the invisible framework of OrbitDesk AI. They ensure that every designer and developer speaks the same mathematical language, preventing arbitrary "magic numbers" from polluting the codebase.

## 1. Color Tokens
*Why: Hardcoded HEX values lead to design rot and broken Dark Modes. All colors must be mapped to semantic tokens.*
- `--color-bg-primary`: The foundational layer.
- `--color-bg-surface`: Elevated elements (cards, sidebars).
- `--color-text-primary`: High-contrast readable text.
- `--color-text-muted`: Metadata and timestamps.
- `--color-border-subtle`: Defining boundaries without shouting.
- `--color-accent-semantic`: (e.g., success, warning, error).

## 2. Typography Tokens
*Why: To maintain rigorous vertical rhythm and hierarchy.*
- `--font-sans`: `Inter, -apple-system, sans-serif`
- `--font-mono`: `JetBrains Mono, Menlo, monospace`
- `--text-xs`: 12px (Metadata)
- `--text-sm`: 14px (Core UI)
- `--text-base`: 16px (Chat Bubbles)
- `--text-lg`: 18px (Subheaders)
- `--text-xl`: 24px (Page Titles)

## 3. Radius Tokens
*Why: OrbitDesk AI is an enterprise tool, not a consumer app. Excessive rounding feels unprofessional; sharp edges feel dated.*
- `--radius-none`: 0px (Attached elements, strict grids)
- `--radius-sm`: 4px (Checkboxes, small badges)
- `--radius-md`: 6px (Buttons, Inputs - The standard)
- `--radius-lg`: 8px (Cards, Modals)
- `--radius-full`: 9999px (Avatars/Status dots only)

## 4. Shadow & Elevation Tokens
*Why: In modern minimal design (Linear/Vercel style), elevation is expressed primarily through 1px borders and background color shifts, not heavy drop shadows.*
- `--elevation-0`: No shadow.
- `--elevation-1`: `0 1px 2px rgba(0,0,0,0.05)` (Cards, Dropdowns)
- `--elevation-2`: `0 10px 30px rgba(0,0,0,0.15)` (Modals, Command Palette)

## 5. Spacing Tokens
*Why: Strict adherence to a 4px/8px baseline grid ensures absolute visual alignment.*
- `--space-1`: 4px
- `--space-2`: 8px
- `--space-3`: 12px
- `--space-4`: 16px (Standard padding)
- `--space-6`: 24px (Section padding)
- `--space-8`: 32px (Page padding)

## 6. Z-Index Strategy
*Why: Uncontrolled z-indexes cause overlapping UI bugs.*
- `--z-base`: 0 (Content)
- `--z-sticky`: 10 (Sticky headers)
- `--z-drawer`: 40 (Side panels)
- `--z-modal`: 50 (Dialogs, Overlays)
- `--z-popover`: 60 (Tooltips, Dropdowns)
- `--z-toast`: 100 (Global notifications)

## 7. Breakpoints
*Why: Establishing standard viewports for responsive degradation.*
- `--screen-sm`: 640px (Mobile portrait)
- `--screen-md`: 768px (Tablet)
- `--screen-lg`: 1024px (Small laptops)
- `--screen-xl`: 1280px (Standard desktop)
- `--screen-2xl`: 1536px (Ultrawide)
