# Product Vision: OrbitDesk AI

## 1. Product Vision
OrbitDesk AI will become the foundational intelligence layer for enterprise support infrastructure. It envisions a future where technical support engineers never have to blindly search wikis or guess diagnostic commands. Instead, they interact with a deterministic, fully transparent, locally-hosted intelligence that provides instantly verifiable resolutions drawn exclusively from secure organizational knowledge.

## 2. Mission
To eradicate the friction of enterprise knowledge retrieval by delivering instantaneous, 100% accurate, and cited resolutions—empowering support teams to reduce MTTR (Mean Time to Resolution) without sacrificing data privacy or operational trust.

## 3. Target Users
- **Primary:** IT Support Engineers (L1/L2)
- **Secondary:** Knowledge Managers, AI Engineers, Operations Managers

## 4. Business Goal
- Decrease L1-to-L2 escalation rates by 30%.
- Reduce MTTR by 40%.
- Ensure absolute data sovereignty by running entirely local LLMs and vector databases, eliminating cloud privacy risks.

## 5. AI Transparency Philosophy
Enterprise users do not trust "magic." A black-box LLM is a liability in a support environment. OrbitDesk AI operates on the principle of **radical transparency**. Every generated sentence must be mathematically traceable back to a specific markdown chunk in the knowledge base. If the AI cannot verify its own claim against the FAISS index, it must fail safely rather than hallucinate.

## 6. Trust Principles
1. **Verification Over Fluidity:** We prefer an AI that safely says "I don't know" over an AI that confidently hallucinates.
2. **Exposed Execution:** The user must be able to view the underlying execution trace (Intent -> Retrieval -> Generation -> Verification) in real-time.
3. **Immutability of Source:** The AI cannot invent commands. It can only synthesize explicitly provided chunks.

## 7. Enterprise UX Principles
Inspired by Linear, Cursor, and Vercel:
- **Information Density:** Prioritize text and data over whitespace padding. Engineers use large monitors and prefer density.
- **Monochrome Dominance:** Starve the UI of color. Reserve color exclusively for semantic meaning (Red = Error, Green = Success).
- **Keyboard Supremacy:** A power user should never have to touch a mouse. Extensive command palette support (⌘K) is mandatory.

## 8. Product Success Metrics
- **Retrieval Success Rate:** > 95%
- **Citation Accuracy (Verification Pass Rate):** 100%
- **Time to First Token (TTFT):** < 800ms
- **Deflection Rate:** 30% reduction in known-issue escalations.
- **Daily Active Usage:** > 90% among support staff.

## 9. Core Features & Prioritization (MoSCoW)

### Must Have
- **AI Workspace (Chat):** The core interface for natural language querying. *Why: The fundamental mechanism for support interaction.*
- **Inline Citations & Source Viewer:** Hoverable UI elements linking AI text to KB chunks. *Why: Crucial for trust and verifiability.*
- **Trace Viewer:** Real-time visibility into LangGraph node execution. *Why: Eliminates the black-box effect.*
- **Global Command Palette:** Keyboard navigation. *Why: Enables the high-speed workflow demanded by enterprise users.*

### Should Have
- **Evaluation Dashboard:** Aggregate metrics (Success Rate, Latency). *Why: Allows Operations to prove ROI and AI Engineers to monitor health.*
- **Knowledge Explorer:** UI to browse the FAISS index and chunk metadata. *Why: Allows Knowledge Managers to audit what the AI actually "knows".*
- **Resolved Cases Archive:** Searchable history of successful resolutions. *Why: Prevents duplicate effort and trains junior engineers.*

### Nice to Have
- **Similar Case Retrieval:** Showing historical tickets matching the current query. *Why: Contextualizes the current issue with past human actions.*
- **System Health Status:** Visual indicator of FAISS and LLM latency. *Why: Preempts user frustration during backend spikes.*

## 10. Features Intentionally Excluded
- **"Fun" Avatars or Personas:** The AI should not have a name or a personality. It is a tool. *Why: Anthropomorphism degrades professional trust.*
- **Web Search Integration:** *Why: Introduces non-deterministic, unverified data into a secure environment.*
- **Consumer-style generic prompts ("Tell me a joke"):** *Why: Wastes compute resources and pollutes metrics.*
- **Complex UI Animations:** *Why: Adds perceived latency. Enterprise users hate waiting for fade-ins.*

## 11. Future Roadmap
- **Phase 2:** Automated Ticket Auto-Drafting (Injecting verified resolutions directly into Jira/ServiceNow).
- **Phase 3:** Automated Knowledge Gap Identification (Flagging frequent user queries that result in "Out of Scope" intents for the Tech Writers).
