# Component Library

## 1. Structure Components
- **Sidebar:** 
  - *Purpose:* Global navigation.
  - *Variants:* Expanded (default), Collapsed (icon-only).
- **Topbar:**
  - *Purpose:* Context, breadcrumbs, and quick actions.
- **Search (Command Palette):**
  - *Purpose:* Global keyboard-driven search and execution.
  - *Interaction:* Blurs background, focuses input immediately.

## 2. Chat & Resolution Components
- **Message Bubble (User):**
  - *Purpose:* Display the original query.
  - *Variants:* Right-aligned, subtle gray background.
- **Answer Card (AI):**
  - *Purpose:* The finalized, verified resolution.
  - *Interaction:* Markdown rendered. Code blocks have copy buttons.
- **Citation Card:**
  - *Purpose:* Inline reference markers `[1]`.
  - *Interaction:* Hover opens Source Card popover.
- **Source Card:**
  - *Purpose:* Displays the exact Markdown chunk retrieved from FAISS.
  - *Props:* `chunk_id`, `text`, `similarity_score`.
- **Similarity Card (Badge):**
  - *Purpose:* Visual indicator of FAISS distance.
  - *Variants:* High (>0.85 = Green), Medium (>0.7 = Yellow), Low (Red).

## 3. Observability Components
- **Execution Timeline:**
  - *Purpose:* Vertical stepper showing `Intent -> Retrieval -> Generation -> Verification`.
  - *States:* Pending (pulse), Success (check), Error (cross).
- **Execution Card:**
  - *Purpose:* Detailed JSON view of a specific trace. 
  - *Interaction:* Collapsible tree view for JSON payload.
- **Metrics Card:**
  - *Purpose:* Dashboard KPI widget (e.g., "Average Latency").
  - *Props:* `label`, `value`, `trend_percentage`.

## 4. Knowledge Base Components
- **Knowledge Card / Row:**
  - *Purpose:* Represents a single chunk in the Explorer.
  - *Props:* `char_count`, `tokens`, `source_file`.
- **Resolved Case Card:**
  - *Purpose:* Historical view of a successful interaction.

## 5. UI Primitives
- **Settings Panel:**
  - *Purpose:* Slide-out drawer or full page for configurations.
  - *Elements:* Toggles, Text Inputs for API keys (masked by default).
