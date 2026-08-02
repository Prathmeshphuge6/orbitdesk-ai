# Iconography

## 1. Icon Philosophy
OrbitDesk AI relies on a **strict, utilitarian, geometric** icon set (e.g., Lucide, Phosphor, or Radix UI Icons). Icons are not decorations; they are functional signposts. 

## 2. Sizes
Icons must snap to the grid. Do not use arbitrary sizes.
- `12px`: Inside badges or dense tables.
- `16px`: The absolute standard. Used in buttons, inputs, and sidebar links.
- `24px`: Used exclusively for empty state graphics or major section headers.

## 3. Stroke & Style
- **Stroke Width:** Strictly `1.5px` or `2px`. Never mix stroke weights across the application.
- **Style:** Outline only. Do not use filled icons unless representing an active/selected state (e.g., a filled Star for a favorited case).

## 4. Semantic Usage
- **Chevron Down:** Expandable/collapsible areas.
- **External Link (Arrow Up Right):** Used only when a link opens a new tab.
- **Check Circle:** Verification passed.
- **Alert Triangle:** Hallucination caught / Escalation required.
- **Copy:** Universally attached to code blocks.

## 5. When NOT to use Icons
- **Don't** use an icon if the text label is perfectly clear and space permits. For example, a button saying `[Submit]` is superior to a button saying `[Paper Airplane Icon] Submit`.
- **Don't** use icons as logos for internal features.
- If an icon is used without a text label (e.g., a standalone Trash can), it MUST have a Tooltip on hover. No exceptions.
