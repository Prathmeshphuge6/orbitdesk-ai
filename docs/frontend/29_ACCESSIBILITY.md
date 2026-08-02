# Accessibility (A11y)

Accessibility is not a feature; it is a fundamental requirement of enterprise software.

## 1. Keyboard Navigation
- Every interactive element must be reachable via the `Tab` key.
- Focus order must strictly follow the visual layout (Left-to-Right, Top-to-Bottom).
- `Enter` or `Space` must activate buttons and links.
- `ESC` must close any active modal, popover, or dropdown.

## 2. Focus States
- Browsers remove default focus rings inconsistently. We mandate a custom focus state globally:
  - `outline: 2px solid var(--color-info)`
  - `outline-offset: 2px`
- **Never** remove the focus ring unless providing a visually equivalent replacement.

## 3. Contrast & Color Blindness
- Background-to-Text contrast must pass WCAG AAA (7:1 ratio).
- **Red/Green Color Blindness (Deuteranomaly):** Do not rely solely on red/green colors to convey Success/Failure. A red "Error" badge must also contain an 'X' icon or the explicit word "Error". 

## 4. ARIA Guidelines
- Use native HTML elements (`<button>`, `<a>`, `<nav>`) whenever possible to get ARIA benefits for free.
- The Chat Output container must use `aria-live="polite"` so screen readers announce incoming tokens naturally without interrupting the user mid-sentence.
- Use `aria-expanded` on any toggle or accordion.

## 5. Touch Targets
- Even if the visual icon is 16x16px, the absolute minimum interactive hit area must be padded out to `44x44px` to support users on tablets or touch screens.
