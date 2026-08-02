# Executive Summary: Core Product Directives

This document serves as the absolute north star for the frontend engineering and design teams. Before writing a single line of code or designing a single component, every contributor must understand these five foundational pillars.

## 1. Product Principles
- **Accuracy Over Aesthetics:** A beautiful UI is worthless if the answer is wrong. Citations and verifiability must take precedence over visual flair.
- **Radical Transparency:** The AI is not a magic black box. The UI must permanently expose the reasoning, the retrieved chunks, and the execution trace for every single generation.
- **Frictionless Velocity:** The product exists to reduce Time to Resolution. If a feature requires three clicks instead of a keyboard shortcut, it is broken. 
- **Graceful Failure:** When the AI doesn't know, it must fail fast, loudly, and safely. It must never attempt to guess.

## 2. Screen Priorities
When allocating frontend development resources and optimizing render performance, adhere strictly to the following hierarchy of importance:
1. **AI Workspace (Priority 1):** The core chat interface. This must render instantly. Streaming text must never jitter. Command palette integration here must be flawless.
2. **Trace Viewer (Priority 2):** The right-hand panel explaining the AI's execution. This is critical for establishing user trust in the first 30 days of adoption.
3. **Knowledge Explorer (Priority 3):** The administrative view of the FAISS index. Must handle large data tables efficiently.
4. **Evaluation Dashboard (Priority 4):** Aggregate metrics for management. 
5. **Settings (Priority 5):** Basic configuration. Lowest priority for UX polish.

## 3. User Goals
Every persona using this application shares a unified set of underlying motivations:
- **Speed:** "I have a customer on hold. Give me the terminal command to reset their VPN tunnel in under 5 seconds."
- **Confidence:** "I need to know *why* the AI generated this command so I don't accidentally break a production database."
- **Traceability:** "If this resolution fails, I need to know exactly which Markdown file in the knowledge base caused the hallucination so I can fix it."
- **Anonymity of Effort:** "The AI should do the heavy lifting of reading 40 pages of documentation, allowing me to focus entirely on the customer interaction."

## 4. Design Constraints
- **Zero "Consumer AI" Patterns:** Do not use bouncy typing indicators, avatars, or overly conversational placeholder text (e.g., "Hi there! How can I help you today?").
- **Strict Monochrome Palette:** The UI must be predominantly black, white, and shades of gray. Color (Red/Green/Amber) is reserved **exclusively** for semantic status indicators (Success, Failure, Warning).
- **Dense Typography:** Optimize the layout for 1080p and 1440p desktop monitors. Use `Inter` font with a 14px base size. Do not waste vertical real estate with excessive padding.
- **No Client-Side AI Processing:** The frontend must remain incredibly lightweight. Absolutely all embeddings, retrieval, and LLM inference occur on the backend FastAPI server.
- **Maximum Animation Duration:** No CSS transition or animation may exceed `200ms`.

## 5. Success Metrics
The frontend team's success will be measured against these strict performance and behavioral KPIs:
- **Time to Interactive (TTI):** The application must be fully usable within `800ms` of launching.
- **Zero Layout Shifts:** Cumulative Layout Shift (CLS) must be `0.0`. Streaming text must append smoothly without pushing other structural UI elements around the screen.
- **Keyboard Adoption:** > 60% of all navigations should eventually occur via the Global Command Palette (`⌘K`) rather than mouse clicks.
- **Zero-State clarity:** 100% of network failures or API timeouts must trigger a clear, actionable error banner rather than a silent failure or an infinite loading spinner.
