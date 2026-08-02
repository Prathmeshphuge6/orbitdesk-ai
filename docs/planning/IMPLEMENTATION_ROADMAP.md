# Implementation Roadmap
**Project:** OrbitDesk Local AI Support Agent
**Based on:** `docs/reviews/backend_audit.md` (2026-08-02)
**Status:** Planning only — no code modified

> Optimising for: **Stability → Correctness → Internship Completion → Production Readiness**

---

## Part 1 — Full Finding Triage (57 Findings)

Legend — Breaking Change Risk: 🔴 High · 🟡 Medium · 🟢 Low · ⚪ None

---

### P0 — Application is Broken (3 findings)

---

**F-7.1 · AIService never wired to the compiled graph**

| Field | Detail |
|---|---|
| Priority | P0 |
| Why it matters | Every real `/chat` POST raises `RuntimeError`. API cannot serve a single chat request in production. Tests mask this by swapping the dependency entirely. |
| Files affected | `src/api/main.py`, `src/api/routes.py`, `src/services/ai_service.py` |
| Estimated effort | 2–3 h |
| Risk | Critical — nothing else works until this is fixed |
| Breaking change risk | 🟡 Medium — changes startup sequence; existing tests unaffected |
| Dependencies | Needs F-16.1 (pipeline must build the graph to inject) |
| Recommended order | #1 |

---

**F-16.1 · No entry point to run the embedding pipeline**

| Field | Detail |
|---|---|
| Priority | P0 |
| Why it matters | Without running the pipeline there is no FAISS index. Retrieval returns empty results silently. No documentation tells a developer how to initialise the system. |
| Files affected | `src/retriever/embedding_generator.py`, new `scripts/initialize.py` |
| Estimated effort | 2–3 h |
| Risk | High — developer onboarding is fully blocked |
| Breaking change risk | 🟢 Low — additive only |
| Dependencies | Informs F-7.1 (composition root builds the graph) |
| Recommended order | #2 |

---

**F-19.1 · LangChain/LangGraph pinned to severely outdated versions**

| Field | Detail |
|---|---|
| Priority | P0 |
| Why it matters | `langgraph==0.0.60` / `langchain==0.1.20` — fresh `pip install` may fail or produce silent incompatibilities with pydantic v2 / NVIDIA packages. Security vulnerabilities unfixed. |
| Files affected | `requirements.txt` |
| Estimated effort | 2–4 h |
| Risk | High — upgrade may surface API breaks requiring code fixes |
| Breaking change risk | 🔴 High — LangGraph 0.2.x changed `StateGraph` compilation API |
| Dependencies | Do before any P1 fixes so the environment is stable |
| Recommended order | #3 |

---
