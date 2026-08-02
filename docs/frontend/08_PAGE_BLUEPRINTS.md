# Page Blueprints

## 1. Dashboard (System Overview)
- **Priority:** High-level health and activity.
- **Header:** "OrbitDesk System Overview", Date.
- **Content:** 
  - Top row: 4 Metric Cards (Total Queries Today, Deflection Rate, Avg Latency, Hallucination Catch Rate).
  - Main area: Activity Heatmap or Simple Bar chart (Requests per hour).
  - Right Panel (Optional): Live feed of recent queries (anonymized).

## 2. AI Workspace (The Core Screen)
- **Priority:** Fast, distraction-free resolution.
- **Header:** Clean topbar.
- **Content:** 
  - Main Chat Feed (Center, max-width 800px for readability).
  - Input bar fixed at the bottom (auto-resizing text area).
- **Right Panel (Trace View):**
  - When a resolution is generated, the right panel populates with the Execution Timeline (Intent -> Retrieval -> Gen -> Verify) so the engineer can trust the output instantly.

## 3. Knowledge Explorer
- **Priority:** Data density and auditability.
- **Header:** "Knowledge Base", Search Input.
- **Content:**
  - Left split: Tree view of Markdown files.
  - Right split: Data table of chunks for the selected file (Chunk ID, Tokens, Similarity to last query).

## 4. Resolved Cases
- **Priority:** Searchability of history.
- **Header:** "Historical Resolutions".
- **Content:**
  - Full-width Data Table (Date, Query, Intent, Human Escalated?, Latency).
  - Clicking a row opens a Side Drawer showing the full interaction trace.

## 5. Evaluation Dashboard
- **Priority:** Platform Engineer insights.
- **Header:** "Evaluation & Metrics".
- **Content:**
  - Top: Aggregate KPI Metrics (from `evaluation_report.json`).
  - Bottom: List of failed verifications or escalated intents requiring KB updates.

## 6. Settings
- **Priority:** Configuration management.
- **Content:**
  - Vertical tabs on the left (General, Models, Keys, System).
  - Simple form fields on the right. 
  - Save actions floating at the bottom right.
