# Release Notes — OrbitDesk AI v1.0.0

Welcome to the 1.0.0 release of OrbitDesk AI! This marks our first production-ready release.

## What's New
- **Complete LangGraph Workflow:** A robust, traceable execution path for AI operations ensuring high reliability.
- **Evidence Panel:** Grounded, verifiable answers with exact source attribution displayed elegantly in the UI.
- **Evaluation Dashboard:** Native metrics dashboard for monitoring pipeline health.
- **Docker Support:** Ready to deploy via `docker-compose.yml`.

## Known Limitations
- **No Token Streaming:** The backend currently requires the LLM to output fully formed JSON before returning to the frontend. Real-time token streaming is planned for v1.1.
- **Local FAISS Index:** Currently relies on a local FAISS index which may be difficult to scale horizontally across multiple backend pods without persistent shared storage.

## Upgrade Notes
This is the initial release. Ensure your `.env` contains `NVIDIA_API_KEY` for the backend and `NEXT_PUBLIC_API_BASE_URL` for the frontend.

---

# Roadmap

## Version 1.1 (Next Release)
- **Streaming Responses:** Implementing SSE to stream raw text tokens to the UI while preserving JSON strictness in the LangGraph output.
- **Authentication:** Integrate NextAuth for secure access control.

## Version 2.0
- **Distributed Vector DB:** Migration from local FAISS to a distributed vector database (e.g., Pinecone or Milvus) for horizontal scalability.
- **Multi-Agent Architectures:** Expanding LangGraph workflows to include specialized agents (e.g., a dedicated Code Assistant Agent).
