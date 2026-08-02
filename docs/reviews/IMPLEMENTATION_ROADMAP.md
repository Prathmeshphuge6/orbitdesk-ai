
# Implementation Roadmap
**Project:** OrbitDesk Local AI Support Agent
**Based on:** Backend Audit Report (2026-08-02)
**Author:** Senior Python Backend Engineer
**Status:** Planning only — no code has been modified

> Optimising for: Project Stability → Correctness → Internship Completion → Production Readiness.
> NOT optimising for perfect code.

---

## Part 1 — Finding Triage (All 57 Findings)

Legend for **Breaking Change Risk**: 🔴 High · 🟡 Medium · 🟢 Low · ⚪ None

---

### F-7.1 — AIService never wired to the compiled graph

| Field | Value |
|---|---|
| **Priority** | **P0 — Application is broken** |
| **Why it matters** | Every real `/chat` POST raises `RuntimeError("Workflow application not initialized")`. The API cannot serve a single successful chat request in production. The test suite masks this by swapping the dependency entirely. |
| **Files affected** | `src/api/main.py`, `src/api/routes.py`, `src/services/ai_service.py` |
| **Estimated effort** | 2–3 h |
| **Risk** | Critical — if not fixed, no other finding matters |
| **Breaking change risk** | 🟡 Medium — changes startup sequence; existing tests pass because they mock the service |
| **Dependencies** | Must be done before 16.1 (pipeline entry point provides the built graph) |
| **Implementation order** | **#1** |

---

### F-16.1 — No entry point to run the embedding pipeline

| Field | Value |
|---|---|
| **Priority** | **P0 — Application is broken** |
| **Why it matters** | Without running the pipeline, there is no FAISS index and no processed chunks. The server starts but every retrieval call will fail or return empty results. No documentation tells a new developer how to initialise the system. |
| **Files affected** | `src/retriever/embedding_generator.py`, new `scripts/initialize.py` |
| **Estimated effort** | 2–3 h |
| **Risk** | High — developer onboarding is completely blocked |
| **Breaking change risk** | 🟢 Low — additive only |
| **Dependencies** | Should be done alongside or immediately after F-7.1 |
| **Implementation order** | **#2** |

---

### F-19.1 — LangChain/LangGraph pinned to severely outdated versions

| Field | Value |
|---|---|
| **Priority** | **P0 — Application is broken** |
| **Why it matters** | `langgraph==0.0.60` and `langchain==0.1.20` are ~2 major versions behind. Fresh `pip install` may fail due to transitive dependency conflicts with `nvidia-api` packages that expect newer LangChain abstractions. Security vulnerabilities are unfixed. The versions are incompatible with current uvicorn/pydantic v2 ecosystems. |
| **Files affected** | `requirements.txt` |
| **Estimated effort** | 2–4 h |
| **Risk** | High — upgrade may surface API changes needing code fixes |
| **Breaking change risk** | 🔴 High — LangGraph 0.2.x changed StateGraph compilation API |
| **Dependencies** | Should be done before starting P1 fixes; pin to minor ranges not patch pins |
| **Implementation order** | **#3** |

---
