# Visual Language

## Whitespace & Alignment
- **Whitespace as Structure:** Do not use lines to separate content unless necessary. Use negative space (24px to 32px gaps) to create groupings.
- **Strict Left-Alignment:** In enterprise dashboards, center-alignment disrupts the eye's natural scanning pattern (F-pattern). Text, headers, and tables must be strictly left-aligned.

## Hierarchy & Typography Rhythm
- Establish visual priority through **weight and color**, not just size. 
- A 14px Semi-Bold white text on a dark background commands more attention than 24px Regular gray text.
- Use uppercase, deeply tracking-spaced text (`letter-spacing: 0.05em`) strictly for tiny section headers (e.g., `OVERVIEW`).

## Contrast & The Enterprise Feel
- **High Contrast:** Text must pass WCAG AAA standards. Use `#FFFFFF` text on `#000000` backgrounds for maximum legibility.
- **The "Premium" Feel:** Premium design is characterized by restraint. It looks expensive because it avoids cheap tricks—no heavy drop shadows, no colorful gradient text, no bouncy animations. It relies on grid perfection and typographic excellence.

## Consistency Rules
- A button must look exactly the same across every view.
- Padding inside cards must be mathematically consistent (always 16px or 24px, never arbitrary numbers like 19px).

## Component Rules
- **Card Usage:** Cards should only be used to group highly distinct pieces of information. Do not put a card inside a card. If the background is already white, use a subtle 1px border instead of a background fill for the card.
- **Illustration Usage:** DO NOT USE heavy vector illustrations (e.g., people high-fiving). If an illustration is needed for an empty state, use geometric, monochromatic wireframes.

## Color Usage & When NOT to use colors
- **DO NOT** use color to make things look "nice."
- Color is exclusively semantic data:
  - Is the system broken? (Red)
  - Did the verification pass? (Green)
  - What is currently selected? (Primary accent / White)
- Everything else remains grayscale. By starving the UI of color, the elements that *do* have color instantly draw the user's eye.
