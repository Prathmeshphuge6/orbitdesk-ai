# Color System

OrbitDesk AI relies on a **stark, high-contrast, monochrome-dominant** palette. Color is never used for decoration. Color is exclusively used to communicate semantic data.

## 1. The Monochrome Foundation
### Light Theme
- **Primary Background (`--bg-primary`):** `#FFFFFF` (Pure white for absolute clarity).
- **Surface Background (`--bg-surface`):** `#FAFAFA` (Extremely subtle gray for cards).
- **Text Primary (`--text-primary`):** `#171717` (Near-black, softer on the eyes than pure `#000`).
- **Text Muted (`--text-muted`):** `#737373` (For timestamps and citations).
- **Border (`--border-subtle`):** `#E5E5E5` (1px crisp lines defining structure).

### Dark Theme
- **Primary Background (`--bg-primary`):** `#0A0A0A` (Deepest off-black).
- **Surface Background (`--bg-surface`):** `#141414` (Slightly elevated gray).
- **Text Primary (`--text-primary`):** `#EDEDED` (Crisp off-white).
- **Text Muted (`--text-muted`):** `#A3A3A3`.
- **Border (`--border-subtle`):** `#262626`.

## 2. Semantic Accents (Use sparingly)
*Allowed only on badges, status dots, toggle switches, and primary call-to-action buttons.*

- **Success (`--color-success`):** `#059669` (Emerald). 
  - *Allowed:* "Verification Passed", System Health Green.
  - *Forbidden:* Text paragraphs, large background fills.
- **Warning (`--color-warning`):** `#D97706` (Amber). 
  - *Allowed:* "Retry Triggered", Escalation Badges.
- **Error (`--color-error`):** `#DC2626` (Red). 
  - *Allowed:* "Network Disconnected", Validation Failures.
- **Information / Primary (`--color-info`):** `#2563EB` (Blue).
  - *Allowed:* Focus rings, active tab underlines, primary submit buttons.

## 3. Interactive States
- **Hover (`--bg-hover`):** 
  - *Light:* `#F5F5F5`
  - *Dark:* `#1F1F1F`
- **Selected (`--bg-selected`):** 
  - *Light:* `#E5E5E5`
  - *Dark:* `#2E2E2E`
- **Disabled:** 
  - *Text:* Use `--text-muted`.
  - *Background:* Use `--bg-surface` with 50% opacity. Cursor must be `not-allowed`.

## 4. The "No Gradients" Rule
Avoid decorative gradients completely. They detract from the enterprise focus. The only exception is a highly subtle, monochrome linear gradient used exclusively for skeleton loaders to indicate asynchronous network activity.
