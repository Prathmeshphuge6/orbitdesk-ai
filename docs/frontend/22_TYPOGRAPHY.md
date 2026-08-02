# Typography

In a text-heavy application like an AI Support Assistant, typography *is* the user interface. Perfect typography eliminates the need for borders and backgrounds to separate information.

## 1. Font Families
- **Primary (UI & Body):** `Inter`. It is legible, geometric, and designed specifically for computer screens.
- **Monospace (Code & Traces):** `JetBrains Mono`. Features high legibility for syntax, JSON execution traces, and terminal commands.

## 2. Visual Hierarchy (The Scale)

### Headings
Headings should be tightly tracked to look solid and authoritative.
- **H1 (Page Titles):** `24px` / `Line Height: 32px` / `Weight: 600` / `Letter Spacing: -0.02em`.
- **H2 (Section Titles):** `18px` / `Line Height: 24px` / `Weight: 500` / `Letter Spacing: -0.01em`.
- **H3 (Card Titles):** `14px` / `Line Height: 20px` / `Weight: 600`.

### Body Text
Body text should be airy to support reading 1000+ words a day without eye strain.
- **Body (AI Chat Output):** `16px` / `Line Height: 26px (1.6)` / `Weight: 400`.
- **UI Base (Sidebar, Tables):** `14px` / `Line Height: 20px (1.4)` / `Weight: 400`.

### Utilities
- **Caption (Metadata, Timestamps):** `12px` / `Line Height: 16px` / `Weight: 500` / `Color: Muted`.
- **Overline (Labels):** `11px` / `Weight: 600` / `Letter Spacing: 0.05em` / `Text Transform: Uppercase`. Used to label extremely dense metric groupings.

## 3. Paragraph & Reading Rules
- **Maximum Reading Width:** Text blocks (like AI responses) must never exceed `65ch` (characters). Lines longer than this cause the user's eye to lose track of the next line when scanning backwards. 
- **Code Blocks:** Must have a distinct background color (e.g., `#000000` in light mode for extreme contrast) and maintain `13px` font size with a `1.5` line height to ensure syntax formatting doesn't wrap awkwardly.

## 4. Typographic Contrast
Do not use font size alone to create hierarchy. 
**Bad:** A 24px gray title and a 16px black subtitle.
**Good:** A 14px uppercase bold gray title over a 16px regular black subtitle. The contrast in weight and case creates perfect separation.
