# Architecture 🏗️

OrbitDesk AI features a modern, decoupled architecture ensuring high performance, scalability, and ease of maintenance.

## High-Level System Architecture

```mermaid
graph LR
    subgraph Frontend [Next.js Client]
        UI[User Interface]
        Z[Zustand Store]
        C[API Client]
    end

    subgraph Backend [FastAPI Server]
        API[REST Endpoints]
        AS[AI Service]
        subgraph LangGraph Workflow
            IC[Intent Classification]
            RD[Retrieve Docs]
            G[Generation]
        end
    end

    subgraph Infrastructure
        VDB[(Vector Database)]
        LLM((NVIDIA LLM))
    end

    UI <--> Z
    Z <--> C
    C <--> |JSON over HTTP| API
    API --> AS
    AS --> IC
    IC --> RD
    RD <--> VDB
    RD --> G
    G <--> LLM
```

## Frontend Design

The frontend is a strictly isolated Next.js (App Router) application.

- **State Management:** Zustand is used with highly granular selectors to prevent widespread React re-renders. Stores are divided cleanly (`chatStore`, `conversationStore`, `systemStore`, `uiStore`).
- **Styling:** Vanilla CSS with CSS modules and Custom Properties. No massive utility libraries are loaded, keeping bundle sizes extremely small.

## Backend Design

The backend acts as the orchestrator for the AI pipeline.

- **FastAPI:** Provides fast, async routing and automatic OpenAPI documentation.
- **LangGraph:** We utilize LangGraph to model the AI execution as a deterministic state machine. This allows us to intercept states, trace latency accurately, and provide a clear upgrade path for complex multi-agent workflows.
- **RAG Implementation:** Documents are processed and indexed into a local FAISS vector store. The Retrieval engine strictly enforces source attribution.

## Future Evolution (Streaming)

Currently, the backend enforces a strictly parsed JSON response to guarantee structure (Citations, Escalation Flags, etc.). Moving forward, we intend to implement server-side streaming:

```mermaid
sequenceDiagram
    participant User
    participant API
    participant Graph
    participant LLM

    User->>API: POST /chat/stream
    API->>Graph: Initiate Workflow
    Graph->>LLM: Stream Request
    loop Token Generation
        LLM-->>Graph: Token
        Graph-->>API: Yield Token
        API-->>User: SSE Chunk
    end
    LLM-->>Graph: Final JSON Meta
    Graph-->>API: Yield Meta
    API-->>User: Final Event
```
