# AI Workspace Specification: OrbitDesk AI

## 1. Purpose
- **Why this screen exists:** The AI Workspace is the operational engine of OrbitDesk AI. It is where L1/L2 Support Engineers spend 8+ hours a day resolving customer issues via natural language querying against a verified, local vector database.
- **What problems it solves:** It eliminates the need to context-switch across 15 different Wiki tabs, Jira boards, and outdated internal portals. It actively prevents hallucination by strictly citing knowledge base chunks alongside the generated answer.
- **Why it is the most important screen:** The entire ROI of the product hinges on the efficiency of this single view. If it is slow, cluttered, or untrustworthy, user adoption drops to zero.

## 2. Layout Blueprint
The application strictly enforces a high-density, three-column layout on standard desktop viewports (1440px+):
- **Sidebar (Left, 260px):** Global navigation, chat history, and system status. *Priority: Low (Peripheral).*
- **Top Navigation (Height: 56px):** Global Command Palette, Breadcrumbs. *Priority: Medium.*
- **Chat Area (Center, max-width: 800px):** The conversational interface. It is center-aligned to reduce eye strain on ultrawide monitors. *Priority: Absolute Highest.*
- **Insights Panel (Right, 360px):** Explainability UI, execution traces, and FAISS citations. *Priority: High.*
- **Bottom Input:** Fixed at the bottom of the Center column, detached from the scrolling chat history. *Priority: High.*

## 3. Component Hierarchy
- **Sidebar**
  - *Logo:* Top left, minimalist monochromatic.
  - *Navigation:* Vertical links to Dashboard, Explorer, etc.
  - *Workspace Switcher:* Dropdown for switching contextual knowledge bases (e.g., "Network Infrastructure" vs "HR Policies").
  - *Health Status:* Small indicator dot at the bottom.
- **Topbar**
  - *Command Palette:* Centered button (`⌘K` trigger).
  - *User Menu:* Minimalist avatar or initials (Top Right).
- **Chat Area**
  - *Message Bubble (User):* Right-aligned, subtle gray background (`--bg-surface`). No avatars.
  - *AI Answer:* Left-aligned, transparent background. Inherits main background to feel like a document rather than a text message.
  - *Markdown Renderer:* Handles bolding, lists, and strict text wrapping.
  - *Code Block:* `JetBrains Mono`, strict black background for extreme contrast. Includes a 1-click "Copy Code" button.
  - *Table:* Dense data views with sticky headers.
  - *Citations:* Inline `[1]` superscript badges.
- **Right Panel (Insights)**
  - *Execution Timeline:* Vertical stepper (Intent -> Retrieval -> Generation -> Verification).
  - *Confidence Card:* Score metric for the current retrieval array.
  - *Sources:* Stacked accordion list of retrieved FAISS markdown chunks.
  - *Similar Case:* Historical ticket matches.
- **Bottom**
  - *Prompt Input:* Auto-resizing `textarea` that grows upwards (max 30vh).
  - *Upload:* Icon for attaching raw error logs (if supported).
  - *Send:* Button (Hidden by default, `Enter` is the primary submit action).

## 4. Information Hierarchy
1. **First (The AI Answer):** The user's eye must immediately land on the AI's generated response in the Center column. Code blocks must be the highest contrast element on the screen because the terminal command is usually the exact resolution they need.
2. **Second (The Input):** The user's eye tracks down to the bottom input to ask follow-up questions or paste logs.
3. **Third (The Right Panel):** When the user doubts the answer, their eye shifts right to verify the citation sources and the timeline trace.

## 5. Chat Experience
- **User Message:** Unobtrusive. Placed to provide context but not distract from the answer.
- **AI Message:** Highly typographic. No typing indicators (like bouncing dots). Tokens snap into the DOM instantly as they stream from the LangGraph node.
- **Markdown & Code:** Syntax highlighting is mandatory. 
- **Citations:** Interactivity is paramount. Hovering a citation `[1]` instantly highlights the corresponding Source Card in the Right Panel. Clicking it locks the Right Panel to that source.
- **Thinking Indicator:** During the `Intent` and `Retrieval` phases of the graph (before generation starts), a subtle skeleton pulse appears.

## 6. Right Panel (Insights)
- **Execution Timeline:** Always appears dynamically during generation. Collapses to a compact "Verified" badge once successful.
- **Confidence Card:** Hidden if similarity > 0.85. (Do not distract the user if the AI is highly confident). Appears only if scores are borderline, prompting human scrutiny.
- **Sources:** Always visible post-generation.
- **Resolved Case:** Appears only if a historical match > 0.90 is found in the FAISS index. Hidden otherwise.

## 7. Retrieved Knowledge Panel (Sources Widget)
- **Similarity:** Rendered as a linear progress bar inside the Source Card.
- **Document Name:** Bolded header (e.g., `vpn_reset_protocol.md`).
- **Section Preview:** The first 3 lines of the markdown chunk. 
- **Expand/Collapse:** Clicking the card expands it (`200ms` slide down) to reveal the full chunk and its exact token count.

## 8. Interaction Behaviour
- **Hover:** Fast `100ms` transitions on interactive elements (e.g., table rows, source cards).
- **Keyboard:** `⌘/` to focus the main chat input. `ESC` closes any open dropdowns or expanded source cards. `Up Arrow` in an empty input recalls the last prompt.
- **Copy:** Hovering a code block reveals a `Copy` icon. Clicking it changes the icon to a `Check` for 2 seconds.

## 9. Loading States
- **Application Loading:** Minimal skeleton frames matching the final 3-column DOM structure. Absolutely no full-page spinners.
- **Streaming:** The "Generating..." state is implied by incoming tokens. Text does not fade in; it snaps.
- **Verification (Self-Correction):** If the graph catches a hallucination and retries, a subtle amber badge appears inline: `Verification Failed. Self-correcting...`.

## 10. Empty States
- **First Visit:** Center column is vertically and horizontally centered. Text: "What would you like to resolve?" with 3 dynamic, highly relevant placeholder queries based on recent system outages.
- **No Similar Case / No Knowledge:** If an insight widget has no data, the widget is hidden entirely. Do not render an empty box that says "No data".

## 11. Error States
- **Network Error:** Top center toast: "Connection lost." Input disables, preventing lost work.
- **Verification Failure (Final):** If max retries hit, render a red inline block: "Automated verification failed. Response withheld due to hallucination risk."
- **Human Escalation:** Replaces AI response with a bold warning card: "Action Aborted. Escalation protocol required. The system cannot safely execute this intent."

## 12. Responsive Behaviour
- **Desktop (1440px+):** Sidebar, Chat, and Right Panel all visible simultaneously.
- **Laptop (1024px to 1439px):** Right Panel collapses into an overlay drawer on the right edge, toggled via an icon.
- **Tablet/Mobile (< 1024px):** Single column. Sidebar and Right Panel become hidden Hamburger/Drawer menus. Chat input fixed to the absolute bottom above the software keyboard.

## 13. Accessibility
- **Keyboard:** Full Tab indexing. Focus traps in drawers. High contrast (`2px` outline) focus rings on all buttons and inputs.
- **ARIA:** `aria-live="polite"` on the streaming chat container to ensure screen readers read the incoming response smoothly.
- **Reduced Motion:** Wrap all CSS transitions in a `@media (prefers-reduced-motion: reduce)` query forcing durations to `0ms`.

## 14. Animation Guidelines
- **Transitions:** Maximum `100ms`.
- **Streaming:** `0ms` text snap.
- **Drawers/Accordions:** Maximum `200ms` slide. Do not make enterprise users wait for UI.

## 15. Performance Guidelines
- **Virtualization:** Use `react-window` or similar for long chat histories to prevent DOM bloat over an 8-hour session.
- **Memoization:** Wrap deeply nested JSON trace viewers in `React.memo` to prevent them from re-rendering every time a new token arrives in the center chat column.
- **Progressive Rendering:** Only render visible text in the Right Panel; lazy load the expanded markdown chunks.

## 16. Design Decisions
- **WHY a 3-column layout?** Splitting the chat from the insights (Right Panel) allows the user to read the answer while simultaneously verifying the source without losing scroll position. Tabs were rejected because they require clicking back and forth (cognitive friction).
- **WHY no Chat Avatars?** Avatars waste horizontal space and promote the illusion that the AI is human. OrbitDesk is a deterministic tool; it does not need a face.
- **WHY hide the Confidence Card on high scores?** "Good design is as little design as possible." If the AI is 99% confident, telling the user is noise. We only surface confidence metrics when they are borderline and require human scrutiny.
- **WHY absolute monochrome?** To eliminate cognitive overload. Support engineers stare at text all day. By removing color from the UI, the actual data (the terminal commands, the source text, the error badges) stands out perfectly.
