# State Management Strategy

*Note: This outlines the conceptual architecture, adaptable to Zustand, Redux, or React Context.*

## 1. Global State
- **Purpose:** Data needed across the entire application shell.
- **Contents:** 
  - `ThemeState` (Light/Dark/System).
  - `SystemHealthState` (Backend API connectivity status, polled every 30s).
  - `SidebarState` (Expanded/Collapsed).

## 2. Chat / Workspace State
- **Purpose:** Manages the active LangGraph session.
- **Contents:**
  - `messages[]`: Array of user queries and AI responses.
  - `activeTrace`: The execution trace (timings, intent, chunks) of the *currently generating* or *last generated* message.
  - `isGenerating`: Boolean to lock inputs during LLM processing.
  - `streamingBuffer`: Temporary string holding tokens before they are finalized into `messages[]`.

## 3. Evaluation & Metrics State
- **Purpose:** Caching heavy analytical data.
- **Contents:**
  - `dashboardMetrics`: JSON payload from `/metrics`.
  - `evaluationReport`: JSON payload from `/evaluation`.
- **Caching Strategy:** Fetch on mount, cache for 5 minutes. Support manual "Refresh" button. Do not poll aggressively.

## 4. Error & Loading State
- **Philosophy:** Errors should be locally scoped where possible.
- **Global Error:** API completely down -> triggers Global State `SystemHealthState = offline` -> UI renders full-screen banner.
- **Local Error:** Single chat fails -> `messages[]` appends an ErrorMessage object. The rest of the UI remains usable.
- **Loading:** Tracked at the component level to prevent full-page re-renders.

## 5. Caching Strategy
- Leverage SWR or React Query principles.
- Data like `Resolved Cases` and `Knowledge Base Chunks` rarely change minute-to-minute. Cache these heavily in the browser to ensure instantaneous page transitions.
- Chat state should be persisted to `localStorage` or `sessionStorage` so an accidental refresh doesn't destroy the support engineer's active context.
