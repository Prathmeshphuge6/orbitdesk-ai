# API Mapping

## 1. POST `/chat`
- **Purpose:** Executes the LangGraph workflow.
- **Request:** `{ "question": "string" }`
- **Response:** `{ "answer": "string", "citations": [], "confidence": float, "intent": "string", "requires_human": bool }`
- **Loading State:** Trigger skeleton loaders in the chat interface. Disable input bar.
- **Error State:** If 500, render a local error bubble: "Backend execution failed. Please check logs."
- **Retry:** Provide a "Regenerate" button next to failed responses.

## 2. GET `/health`
- **Purpose:** Monitor backend connectivity.
- **Request:** Empty.
- **Response:** `{ "status": "ok", "version": "1.0.0" }`
- **Loading State:** None (polled in background).
- **Error State:** If timeout or 5xx, switch Global SystemHealthState to red. Show toast.

## 3. GET `/metrics`
- **Purpose:** Populate the high-level Dashboard KPIs.
- **Request:** Empty.
- **Response:** `{ "metrics": { "Retrieval Success Rate": float, ... } }`
- **Loading State:** Skeleton blocks on KPI cards.
- **Error State:** Render empty cards with a subtle warning icon and "Data unavailable."

## 4. GET `/evaluation`
- **Purpose:** Populate the detailed Evaluation Dashboard.
- **Request:** Empty.
- **Response:** `{ "metrics": {}, "results": [] }`
- **Loading State:** Skeleton rows in the evaluation data table.
- **Error State:** Toast notification: "Failed to load evaluation report. Ensure evaluation framework has run."

## 5. GET `/trace` (Future Expansion)
- **Purpose:** Fetch a specific execution trace.
- **Loading State:** Spinner in the Trace Viewer side-panel.
- **Error State:** "Trace expired or not found."
