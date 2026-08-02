# Component Guidelines

Every component must justify its existence. Do not create variations unless mathematically required.

## 1. Button
- **Purpose:** Trigger a discrete action.
- **Variants:**
  - *Primary:* Solid high-contrast background (e.g., Black in light mode). Used for submission.
  - *Secondary:* `1px` border, transparent background. Used for cancellations.
  - *Ghost:* No border, no background. Used for icon buttons (like "Copy Code") to avoid visual clutter.
- **States:** Default, Hover (`-bg-hover`), Active (`scale: 0.98`), Disabled (Opacity 50%, not-allowed cursor).
- **Don't:** Never use Primary buttons for destructive actions; use Secondary buttons with a `--color-error` text override.

## 2. Input & Search
- **Purpose:** Accept text.
- **Variants:** Single line (Search), Multi-line auto-expanding (Chat Input).
- **Interaction Behavior:** Must show a strict 2px Focus Ring (`--color-info`) on active state. 
- **Do:** Always provide a keyboard shortcut hint (e.g., `⌘K`) visually inside the search bar.

## 3. Card
- **Purpose:** Group distinctly related information.
- **Visual Hierarchy:** `1px` border (`--border-subtle`). No heavy drop shadows. 
- **Don't:** Do not nest cards inside cards. It creates infinite borders.

## 4. Badge & Chip
- **Purpose:** Represent status or tag metadata.
- **States:** 
  - *Success:* Green tinted background, Dark Green text.
  - *Error:* Red tinted background, Dark Red text.
- **Do:** Keep typography extremely small (Caption size 12px) and strictly Uppercase or Titlecase.

## 5. Modal & Drawer
- **Purpose:** Interrupt the user for a critical choice (Modal) or provide deep context without losing the underlying page (Drawer).
- **Interaction:** Modals must have a deeply blurred or darkened backdrop (`bg-black/50`). Drawers slide in from the right over `200ms`. Pressing `ESC` must close both.

## 6. Tooltip
- **Purpose:** Clarify an icon or truncated text.
- **Visual Hierarchy:** Black background, white text. `0px` border radius for ultimate sharpness, or `4px` max. 
- **Interaction:** 0ms delay. They must appear instantly on hover.

## 7. Table
- **Purpose:** Display dense datasets (Knowledge Explorer).
- **Visual Hierarchy:** No vertical borders between columns. Subtle `1px` horizontal borders between rows. Sticky headers are mandatory.
- **Don't:** Do not paginate with infinite scroll. Use strict numbered pagination for predictability.

## 8. Loading Skeleton
- **Purpose:** Reduce perceived latency while fetching data.
- **Interaction:** Monochromatic pulse. Do NOT use multi-colored gradients. Must perfectly match the dimensions of the final loaded content to prevent Layout Shift.

## 9. Empty State
- **Purpose:** Guide the user when no data exists.
- **Do:** Provide a clear, one-sentence explanation and a primary action button (e.g., "Clear Filters").
- **Don't:** Do not use full-color illustrations. Use monochrome, 1px stroke wireframe icons if visual weight is needed.
