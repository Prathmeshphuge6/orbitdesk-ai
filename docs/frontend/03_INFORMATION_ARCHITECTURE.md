# Information Architecture

## 1. Global Structure
The application adopts a **Sidebar-first** architecture. The left sidebar is the primary navigation hub, anchoring the user. The top bar is reserved strictly for context (breadcrumbs) and quick utility actions.

## 2. Primary Navigation (Left Sidebar)
Provides access to the core functional domains.
- **Dashboard:** High-level metrics and system overview.
- **AI Workspace:** The central conversational interface for query resolution.
- **Knowledge Explorer:** The administrative view of the underlying vector database.
- **Resolved Cases:** Historical archive of successful support interactions.
- **Evaluation:** Advanced analytics and trace data for AI Engineers.

## 3. Secondary Navigation (Submenus & Tabs)
Used to organize complex views without cluttering the primary sidebar.
- **Inside Evaluation:**
  - `Metrics Overview` (Charts and KPIs)
  - `Execution Traces` (Raw JSON and node timelines)
- **Inside Settings:**
  - `General` (Theme, Preferences)
  - `Models` (LLM config, Embedding Config)
  - `System Health` (Backend connectivity status)

## 4. Breadcrumbs (Top Bar - Left)
Provides deep-link context. 
- *Example:* `OrbitDesk > Knowledge Explorer > networking_policies.md > Chunk #1042`
- *Interaction:* Clicking any breadcrumb segment navigates up the hierarchy.

## 5. Global Search (Command Palette)
- **Trigger:** `⌘ + K` (Mac) or `Ctrl + K` (Windows).
- **Functionality:** A floating, blurred modal that intercepts keyboard input globally.
- **Commands Available:**
  - `Ask AI: [query]` -> Navigates to AI Workspace and executes query.
  - `Go to: [page_name]` -> Quick navigation.
  - `Search Cases: [query]` -> Navigates to Resolved Cases with filter applied.

## 6. Quick Actions (Top Bar - Right)
- **Network Health Indicator:** A minimalistic dot (Green = Connected, Yellow = High Latency, Red = Disconnected).
- **Theme Toggle:** Sun/Moon icon.
- **Help/Shortcuts (`?`):** Opens a cheat sheet of keyboard commands.

## 7. Page Dictionary & Purpose
| Page | Purpose | Suggested Hierarchy |
|---|---|---|
| **Dashboard** | Bird's-eye view of platform health and usage ROI. | `/dashboard` |
| **AI Workspace** | Core tool for L1/L2 engineers to get answers. | `/workspace` |
| **Knowledge Explorer** | Tool for Tech Writers to audit chunks and tokens. | `/knowledge` |
| **Resolved Cases** | Searchable history for training and deduplication. | `/cases` |
| **Evaluation** | Deep dive into LangGraph metrics for AI Engineers. | `/evaluation` |
| **Settings** | API keys, themes, and configuration. | `/settings` |
| **System Health** | Raw logs and FastAPI connection diagnostics. | `/settings/health` |
