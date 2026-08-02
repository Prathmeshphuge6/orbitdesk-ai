# Design Checklist

Before any PR is merged or any design is handed off to frontend engineering, it must pass this strict enterprise checklist.

## 1. Visual Clutter
- [ ] Are there any decorative elements (lines, borders, illustrations) that can be removed without losing meaning?
- [ ] Are there nested cards (a card inside a card)? (If yes, refactor to a flat hierarchy).
- [ ] Is color being used decoratively? (If yes, revert to monochrome).

## 2. Typography & Readability
- [ ] Does every text block have a line height of at least `1.4` (UI) or `1.6` (Reading)?
- [ ] Are all paragraphs constrained to a maximum width of `65ch`?
- [ ] Is the primary text contrast at least 7:1 (WCAG AAA)?

## 3. Interaction & Speed
- [ ] Does every clickable element have a distinct Hover and Focus state?
- [ ] Is the longest animation on the screen `200ms` or less?
- [ ] Does the page transition instantly without loaders if the data is already cached?

## 4. AI Transparency & Trust
- [ ] If the AI generates a claim, is there a visual citation `[1]` attached?
- [ ] Can the user easily access the Execution Trace for this specific generation?
- [ ] Are all failure states (hallucinations, API timeouts) handled gracefully without breaking the layout?

## 5. Accessibility
- [ ] Can you complete the entire user flow using only the `Tab`, `Enter`, and `ESC` keys?
- [ ] Do status indicators rely on icons/text in addition to just color?

*If any box is unchecked, the design is not ready for implementation.*
