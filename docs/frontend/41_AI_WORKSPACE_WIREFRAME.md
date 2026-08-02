# AI Workspace: Visual Wireframe & Redline Specification

*This document serves as the absolute source of truth for the visual implementation of the AI Workspace. It replaces a Figma redline file. All measurements are exact and must be implemented precisely.*

## 1. Global Canvas & Grid
- **App Wrapper:** `100vw` / `100vh`. `overflow: hidden`. The outer shell never scrolls.
- **Background Color:** `--bg-primary` (Light: `#FFFFFF`, Dark: `#0A0A0A`).
- **Layout Model:** CSS Grid or Flexbox.
  - Left Sidebar: Fixed `260px` (or `64px` collapsed).
  - Right Panel: Fixed `360px` (only present when expanded).
  - Center Chat: `1fr` (takes remaining space).

---

## 2. Left Sidebar (Global Navigation)
- **Width:** `260px` strictly.
- **Border-Right:** `1px solid var(--border-subtle)`.
- **Background:** `--bg-surface`.
- **Internal Padding:** `16px` top/bottom, `12px` left/right.
- **Navigation Links:**
  - *Height:* `32px`.
  - *Border Radius:* `6px`.
  - *Padding:* `0 8px`.
  - *Gap (Icon to Text):* `8px`.
  - *Typography:* `--text-sm` (14px), Regular.
  - *Hover State:* `--bg-hover`, `100ms` transition.
  - *Active State:* `--bg-selected`, Font-Weight `500`.

---

## 3. Top Navigation Bar
- **Height:** `56px` strictly.
- **Border-Bottom:** `1px solid var(--border-subtle)`.
- **Background:** `--bg-primary` (solid, no opacity).
- **Padding:** `0 24px`.
- **Flex Layout:** `justify-content: space-between`, `align-items: center`.
- **Breadcrumb Text:**
  - *Typography:* `--text-sm` (14px), `--text-muted`.
  - *Separator (`/`):* `8px` horizontal margin.
- **Command Palette Trigger (Center):**
  - *Width:* `240px`.
  - *Height:* `32px`.
  - *Border Radius:* `6px`.
  - *Border:* `1px solid var(--border-subtle)`.
  - *Padding:* `0 12px`.
  - *Typography:* "Search... ⌘K" in `--text-sm`, `--text-muted`.

---

## 4. Center Chat Area
- **Width constraints:** The container is `1fr`, but the inner message list must be max-width `800px` and perfectly centered `margin: 0 auto`.
- **Padding:**
  - *Top:* `24px`.
  - *Bottom:* `120px` (Allows the last message to scroll completely above the fixed input bar).
  - *Left/Right:* `32px`.
- **User Message Bubble:**
  - *Alignment:* Flush right (or simply distinct from AI message).
  - *Background:* `--bg-surface`.
  - *Border Radius:* `8px`.
  - *Padding:* `12px 16px`.
  - *Margin-Bottom:* `24px`.
  - *Typography:* `--text-base` (16px), Line-height `1.5`.
- **AI Answer Container:**
  - *Alignment:* Flush left.
  - *Background:* Transparent (inherits `--bg-primary`).
  - *Margin-Bottom:* `32px`.
  - *Typography:* `--text-base` (16px), Line-height `1.6`. `--text-primary`.
- **Code Blocks (Inside AI Answer):**
  - *Background:* `#000000` (Always deep black, even in light mode for contrast).
  - *Border Radius:* `6px`.
  - *Padding:* `16px`.
  - *Margin:* `16px 0`.
  - *Typography:* `--font-mono`, `13px`, Line-height `1.5`. Text color: `#E5E5E5`.
- **Citations (`[1]`):**
  - *Typography:* `11px`, `--font-mono`.
  - *Vertical Align:* `super`.
  - *Padding:* `2px 4px`.
  - *Background:* `--bg-surface`.
  - *Border Radius:* `4px`.
  - *Margin-Left:* `2px`.

---

## 5. Right Panel (Insights & Traces)
- **Width:** `360px` strictly.
- **Border-Left:** `1px solid var(--border-subtle)`.
- **Background:** `--bg-surface`.
- **Padding:** `24px 16px`.
- **Section Gaps:** `24px` between Trace Timeline, Sources, and Similar Cases.
- **Section Headers:**
  - *Typography:* `--text-xs` (12px), Uppercase, `--text-muted`, Letter-spacing `0.05em`.
  - *Margin-Bottom:* `12px`.
- **Execution Timeline Node:**
  - *Circle:* `16px` width/height. Border `2px solid`.
  - *Line:* `2px` width, centered vertically under the circle.
  - *Text:* `--text-sm` (14px). Margin-left `12px`.
- **Source Card (FAISS Chunk):**
  - *Border:* `1px solid var(--border-subtle)`.
  - *Border Radius:* `6px`.
  - *Background:* `--bg-primary`.
  - *Padding:* `12px`.
  - *Margin-Bottom:* `8px`.
  - *Title Typography:* `--font-mono`, `12px`, Bold.

---

## 6. Bottom Input Box
- **Positioning:** `position: absolute` (or fixed within the center flex column), anchored to the bottom.
- **Width:** Matches the chat container max-width (`800px`).
- **Margin:** `0 auto 24px auto`.
- **Container Styling:**
  - *Background:* `--bg-primary`.
  - *Border:* `1px solid var(--border-subtle)`.
  - *Border Radius:* `8px`.
  - *Box Shadow:* `--elevation-2` (`0 10px 30px rgba(0,0,0,0.1)`) to float above chat text.
  - *Padding:* `12px 16px`.
- **Textarea behavior:**
  - *Min-Height:* `24px` (1 line).
  - *Max-Height:* `200px` (Auto-scrolls after this).
  - *Typography:* `--text-base` (16px), Line-height `1.5`.

---

## 7. Interactive States & Timings
- **Focus Rings:** ANY focused element (Input, Button, Citation) MUST have `outline: 2px solid var(--color-info); outline-offset: 2px;`.
- **Button Hover:** `--bg-hover` transitions over `100ms linear`.
- **Streaming Text:** New tokens appear with `0ms` delay. No fading.
- **Skeleton Pulse:** Skeletons use `animation: pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite;`. Opacity alternates between `0.4` and `0.8`.

---

## 8. Reasoning for Key Measurements
- **Why max-width 800px for chat?** Eye-tracking studies show that reading comprehension drops significantly on lines longer than ~70 characters. 800px perfectly contains a 65-70ch line at 16px font size.
- **Why 1px borders instead of drop shadows for cards?** Drop shadows create visual noise. In an interface where an engineer might have 15 different Source Cards and Similar Case Cards open, 1px borders keep the UI flat, predictable, and clean.
- **Why black code blocks in light mode?** Terminal syntax highlighting relies on distinct colors (strings, booleans, keywords). These colors lose contrast against light backgrounds. Forcing a dark background for code blocks ensures perfect WCAG AAA contrast regardless of the user's OS theme.
