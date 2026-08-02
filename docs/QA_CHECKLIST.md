# QA Checklist & Production Readiness

Before tagging a release, OrbitDesk AI must pass the following QA checklist.

## 1. User Flows
- [ ] **Basic Inquiry:** User asks a generic question (e.g., "What is OrbitDesk?"). System responds correctly.
- [ ] **Contextual Inquiry:** User asks a domain-specific question. System retrieves relevant chunks, correctly cites them, and populates the Evidence Panel.
- [ ] **Escalation:** User asks a question completely outside the domain. System successfully sets `requires_human: true`.

## 2. Frontend Validation
- [ ] **Responsive Design:** Verified on 320px (Mobile), 768px (Tablet), and 1440px+ (Desktop).
- [ ] **Dark Mode:** Toggles correctly respecting system preferences; no contrast violations.
- [ ] **Evidence Panel:** Opens smoothly; characters limit and citation numbers match the text.
- [ ] **Evaluation Dashboard:** Safely handles empty states, API errors, and displays fetched metrics correctly.

## 3. Backend Validation
- [ ] **Dependency Management:** Container builds successfully using `backend.Dockerfile`.
- [ ] **LangGraph Execution:** All state transitions function without stalling; tracer outputs correct latency logs.
- [ ] **CORS Configuration:** API accepts requests only from permitted frontend origins.
- [ ] **LLM Integration:** Handles NVIDIA API timeouts and authentication failures gracefully (500/503 errors).

## 4. Operational Readiness
- [ ] **Docker Orchestration:** `docker-compose up` cleanly launches both services.
- [ ] **Environment Variables:** Secrets are passed securely and not baked into images.
- [ ] **Logging:** No PII is emitted to stdout; errors are strictly typed.

---

## Final Assessment: Production Ready

Based on the architectural integrity, decoupling of services, the resilience of the LangGraph state machine, and the implementation of real-time pipeline evaluation, **OrbitDesk AI v1.0.0 is conditionally recommended for Production Release.**

**Conditions for deployment:**
1. Horizontal scaling of the vector database (currently local FAISS) must be addressed if traffic exceeds single-node capacity.
2. NVIDIA API latency must be continuously monitored via the Evaluation Dashboard to prevent timeout cascading.
