# Accessibility (a11y) Strategy

## 1. Keyboard Navigation
- The entire application MUST be navigable without a mouse.
- **Tab Flow:** Must strictly follow the visual hierarchy (Top to Bottom, Left to Right).
- **Focus Trapping:** When a modal or the Command Palette (⌘K) is open, the Tab key must cycle *only* within the modal. Pressing `ESC` must close it and return focus to the previous element.

## 2. ARIA Roles
- Use semantic HTML tags (`<nav>`, `<main>`, `<article>`) by default.
- Use `aria-live="polite"` on the AI Chat Output container so screen readers announce incoming generated text smoothly without aggressively interrupting the user.
- Use `aria-expanded` on accordion elements and dropdowns.

## 3. Focus States
- Browsers' default focus rings are often stripped out by CSS resets. We must explicitly define a high-visibility focus state globally:
  ```css
  *:focus-visible {
    outline: 2px solid var(--accent-color);
    outline-offset: 2px;
  }
  ```
- **Never** use `outline: none` without providing a custom visual alternative.

## 4. Contrast
- The color palette is designed to pass WCAG AAA standards.
- Warning text (Yellow/Orange) on light backgrounds often fails contrast checks. Use darker amber shades or pair with a contrasting icon.

## 5. Touch Targets
- Interactive elements (links in tables, citation badges `[1]`) must have a minimum clickable area of 44x44px for touch interfaces, even if the visual element is smaller. Use padding or invisible pseudo-elements to expand the hit area.
