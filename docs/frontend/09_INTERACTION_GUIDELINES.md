# Interaction Guidelines

## States
- **Hover:** Subtle background dimming (e.g., `opacity 0.8` or `bg-gray-100`). Cursor must change to pointer for interactive elements.
- **Focus:** CRITICAL for keyboard navigation. A highly visible 2px outline (accent color) with a 2px offset must appear on focused inputs, buttons, and links.
- **Click (Active):** Slight scale down (`scale: 0.98`) to provide tactile feedback.

## Loading & Streaming
- **Initial Load:** Minimalist skeleton screens matching the exact layout of the incoming data. No spinners if possible.
- **Streaming (AI Generation):** As tokens arrive, they append seamlessly. Scroll locks to the bottom automatically unless the user manually scrolls up, at which point auto-scroll is suspended.

## Keyboard Shortcuts
- Must be treated as a primary interaction method.
- `⌘ + K`: Global Command Palette.
- `⌘ + /`: Focus chat input.
- `ESC`: Close any modal, popover, or dropdown.
- `Enter`: Submit chat (Shift+Enter for new line).

## Specific Interactions
- **Search:** Search bars should auto-focus when their respective page loads.
- **Expand/Collapse:** Use standard chevron icons. The animation must be fast (see Animation System).
- **Empty State:** Provide a primary Call-to-Action (CTA). (e.g., "No resolved cases. -> Go to Workspace to run a query").
- **Confirmation:** Destructive actions (e.g., "Clear History") require a double-click confirmation or a small popover requiring a strict 'Confirm' button press. No intrusive JS alerts.
