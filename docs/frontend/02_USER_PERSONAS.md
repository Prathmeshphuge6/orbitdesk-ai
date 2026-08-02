# User Personas: OrbitDesk AI

## 1. IT Support Engineer (Primary User)
**Background:** Sarah is an L1/L2 support engineer working in a high-volume enterprise helpdesk. She handles 40-50 tickets daily, ranging from password resets to complex database connection timeouts.
**Daily Workflow:** Operates with multiple monitors. Ticket queue on the left, OrbitDesk AI on the right. She rapidly copies error logs from users and pastes them into the AI to find resolutions.
**Technical Expertise:** Intermediate. Understands scripting and infrastructure, but hasn't memorized every obscure CLI flag.
**Pain Points:** 
- Searching Confluence takes 5 minutes to find a single terminal command.
- Documentation is often outdated, leading her to run the wrong commands.
- Frustrated by slow, bloated web tools.
**Goals:** Minimize Time-to-Resolution. Get the exact command needed, verify it quickly, and close the ticket.
**Most Used Screens:** AI Workspace, Resolved Cases.
**Most Important Features:** Keyboard shortcuts (⌘K), inline copy-to-clipboard buttons, instant citation hovering.
**Typical Questions:** "What is the command to forcefully reset the VPN tunnel on a Cisco Meraki router?"

## 2. System Administrator
**Background:** Marcus maintains internal infrastructure, including the servers hosting OrbitDesk AI (FastAPI, FAISS, LLM models).
**Daily Workflow:** Primarily lives in the terminal, monitoring server loads and network health. Occasionally checks the AI frontend to ensure uptime.
**Technical Expertise:** Expert.
**Pain Points:** 
- Tools that fail silently without exposing error logs.
- Dashboards that look pretty but obscure raw system data.
**Goals:** Maintain 99.9% uptime for the OrbitDesk platform.
**Most Used Screens:** System Health, Developer Tools, Settings.
**Most Important Features:** Raw error output, API Health polling, clear latency metrics.
**Typical Questions:** "Is the FAISS index currently loaded into memory?"

## 3. Knowledge Manager
**Background:** David is a Technical Writer. He maintains the thousands of Markdown files that feed the FAISS index.
**Daily Workflow:** Reviews tickets to see where documentation is lacking. Updates markdown files and triggers ingestion pipelines.
**Technical Expertise:** Moderate. Understands Markdown, Git, and basic search architecture.
**Pain Points:** 
- Not knowing how the AI is interpreting his documentation.
- Finding out that a chunk was too large or too small, ruining the semantic search.
**Goals:** Ensure the knowledge base is perfectly structured so the AI can retrieve exactly the right context.
**Most Used Screens:** Knowledge Explorer, Evaluation.
**Most Important Features:** Viewing the exact chunk boundaries and token counts of specific files.
**Typical Questions:** "Why did the AI fail to answer the query about SSO? Which chunk was retrieved instead?"

## 4. Operations Manager
**Background:** Elena runs the Support Desk. She reports to the VP of Operations regarding team efficiency and software ROI.
**Daily Workflow:** Reviews weekly dashboards to identify trends, ticket deflection rates, and employee performance.
**Technical Expertise:** Low-to-Moderate. Focuses on data and business metrics rather than code.
**Pain Points:** 
- Software that cannot prove its own ROI.
- High escalation rates for issues that are already documented.
**Goals:** Prove that OrbitDesk AI is reducing MTTR and saving the company money.
**Most Used Screens:** Evaluation, Analytics Dashboard.
**Most Important Features:** Top-level KPIs (Retrieval Success Rate, Average Latency, Escalation Rate).
**Typical Questions:** "What percentage of queries this week required human escalation?"

## 5. AI Engineer
**Background:** Alex is the platform engineer who configured LangGraph, BAAI embeddings, and the Gemma LLM.
**Daily Workflow:** Fine-tuning embedding strategies, adjusting retrieval similarity thresholds, and debugging graph logic.
**Technical Expertise:** Expert (Python, FAISS, LLMs).
**Pain Points:** 
- AI hallucinations destroying user trust.
- Inability to see the intermediate states of the LangGraph workflow.
**Goals:** Achieve a 0% hallucination rate through strict graph verification.
**Most Used Screens:** AI Workspace (Trace Viewer), Evaluation.
**Most Important Features:** Execution Traces. The ability to see exactly what similarity score a chunk received, how long the LLM took to generate, and why the Verification node failed.
**Typical Questions:** "Did the fallback retry loop trigger on this hallucinated citation, and how long did the retry take?"
