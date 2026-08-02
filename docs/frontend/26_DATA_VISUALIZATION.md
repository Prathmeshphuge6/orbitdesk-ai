# Data Visualization

Enterprise dashboards often fail because they bombard the user with useless charts. OrbitDesk AI avoids "chart junk" entirely.

## 1. Philosophy: Text over Charts
If a metric can be expressed as a single bold number, do not draw a chart for it. 
*Example:* Do not use a pie chart to show that 95% of queries were resolved. Just write **95%** in a Metric Card.

## 2. Permitted Visualizations

### Metric Cards
- **Purpose:** Display top-level KPIs (e.g., Average Latency).
- **Structure:** 
  - Top: Label (`12px Muted Uppercase`)
  - Middle: Primary Value (`24px Bold High-Contrast`)
  - Bottom: Delta (`12px Green/Red` indicating e.g., "↓ 12ms from last week").

### Progress Bars (Linear)
- **Purpose:** Showing capacity or threshold limits (e.g., FAISS similarity score).
- **Style:** Strictly horizontal. `4px` tall. Subtle background (`--bg-surface`), filled with semantic color (Green/Yellow/Red).

### Timelines (Execution Steppers)
- **Purpose:** Showing the progression of a LangGraph trace.
- **Style:** Vertical line connecting small circular nodes. 
- *Why:* It maps perfectly to the mental model of reading code execution.

### Dense Tables
- **Purpose:** Sorting and filtering hundreds of Resolved Cases or Knowledge Chunks.
- **Style:** Monospaced numbers, right-aligned for easy decimal scanning. Left-aligned text. 

## 3. What to Avoid
- **Pie Charts / Donut Charts:** Humans are terrible at judging area. Do not use them.
- **3D Graphs:** Banned.
- **Gauges / Speedometers:** Banned. They waste enormous amounts of space to show a single percentage. Use a Metric Card.
