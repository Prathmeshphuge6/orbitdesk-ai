# Spacing & Layout

The layout of OrbitDesk AI must feel highly engineered. It relies on strict adherence to a geometric grid.

## 1. The Spacing Scale
All margins, paddings, and gaps must be multiples of 4px.
- `4px` - Between icon and text inside a button.
- `8px` - Between related text elements (Title and Subtitle).
- `16px` - Standard padding inside cards and modals.
- `24px` - Gaps between disparate cards.
- `32px` - Margins between major page sections.
- `64px` - Padding at the absolute bottom of a scrolling chat window.

## 2. Container Widths
- **Sidebar Width:** Fixed at `260px`. Collapses to `64px`.
- **Topbar Height:** Fixed at `56px`. This is slim enough to maximize vertical space but tall enough to comfortably house breadcrumbs and quick actions.
- **Right Panel (Trace Viewer):** Fixed at `360px` or `400px`. Required to comfortably display nested JSON trees without aggressive text wrapping.
- **Center Content (Chat):** `Fluid`, but the text containers *inside* the center column must max out at `800px` (approx 65-70ch). The remaining space becomes balanced margins.

## 3. Responsive Grid
- The main layout utilizes CSS Grid or Flexbox.
- `100vw / 100vh` lock: The outer shell of the application never scrolls. 
- Only inner containers (the chat history, the knowledge table) are permitted to overflow on the Y-axis (`overflow-y: auto`). This prevents the sidebar and topbar from vanishing when the user scrolls down a long resolution.

## 4. Whitespace Rules (Negative Space)
- **Do not trap whitespace:** Empty space should push outwards, separating content blocks.
- **Alignment is law:** The left edge of a header must align perfectly with the left edge of the paragraph below it, which must align perfectly with the left edge of the table below that. A single 4px misalignment destroys the enterprise feel.
- **Card Padding:** Must be perfectly symmetrical. `16px` top/bottom/left/right. If you need asymmetric padding, the component is likely structured incorrectly.
