# Responsive Strategy

## Philosophy
OrbitDesk AI is an enterprise tool built primarily for desktop environments. However, on-call engineers may need to access it via tablets or mobile devices. 

## 1. Desktop (1440px and above)
- **Layout:** Maximum efficiency.
- **Sidebar:** Expanded by default (approx. 240px wide).
- **Panels:** AI Workspace allows the Right Panel (Trace Viewer) to be persistently open alongside the chat.
- **Tables:** Full data density. All columns visible.

## 2. Laptop (1024px to 1439px)
- **Layout:** Standard workspace.
- **Sidebar:** Expanded by default.
- **Panels:** Right Panel (Trace Viewer) becomes an overlay or pushes the main chat to a narrower (but still readable) width. 
- **Tables:** Hide lower-priority columns (e.g., `word_count`, keeping `chunk_id` and `similarity`).

## 3. Tablet (768px to 1023px)
- **Layout:** Focused mode.
- **Sidebar:** Collapsed to icon-only mode by default.
- **Panels:** Trace Viewer strictly opens as a modal or a full-width bottom sheet.
- **Interactions:** Touch targets must be slightly enlarged (minimum 44x44px).

## 4. Mobile (Below 768px)
- **Layout:** Single column.
- **Sidebar:** Hidden completely. Accessible via a hamburger menu in the top-left header.
- **Tables:** Convert standard data tables into stacked card lists to prevent horizontal scrolling.
- **Keyboard:** Ensure the chat input does not get obscured by the mobile OS software keyboard. Auto-scroll must aggressively track the bottom of the screen.
