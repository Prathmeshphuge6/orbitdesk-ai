# OrbitDesk AI 🚀

OrbitDesk AI is a next-generation local AI support agent. It combines a highly responsive Next.js frontend with a powerful FastAPI and LangGraph-driven backend to provide contextual, verifiable AI assistance.

![Chat Workspace](./docs/images/chat_workspace.png)

## Features

- **Verifiable Intelligence:** The AI doesn't just guess; it retrieves context from a local vector database and provides hard citations via the **Evidence Panel**.
- **Real-Time Evaluation:** Monitor pipeline health, retrieval accuracy, and latency directly within the **Evaluation Dashboard**.
- **Modular Agent Workflow:** Powered by LangGraph, OrbitDesk intelligently classifies intents, retrieves documents, and evaluates if human escalation is required.
- **Beautiful UI:** Sleek, modern interface supporting Dark Mode and fully responsive design.

## Architecture Overview

Our application is cleanly split into two distinct tiers:

### Frontend
- **Framework:** Next.js (App Router)
- **State Management:** Zustand (Immutable, strict selectors)
- **Styling:** CSS Modules with dynamic CSS custom properties for theming.

### Backend
- **Framework:** FastAPI
- **Workflow:** LangGraph (State machine for AI pipelines)
- **Vector DB:** FAISS
- **LLM:** NVIDIA Gemma-4-31B-IT

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed diagrams.

## Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 20+ (for local development)
- Python 3.11+ (for local development)
- NVIDIA API Key

### Running with Docker (Recommended)

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-org/orbitdesk-ai.git
   cd orbitdesk-ai
   ```

2. **Configure Environment:**
   ```bash
   cp .env.example .env
   # Edit .env and add your NVIDIA_API_KEY
   ```

3. **Initialize Knowledge Base:**
   *Required before first startup to build the local vector search index.*
   ```bash
   python scripts/initialize.py
   ```

4. **Launch Services:**
   ```bash
   docker-compose up --build
   ```

5. **Access the App:**
   - Frontend: `http://localhost:3000`
   - Backend API Docs: `http://localhost:8000/docs`

## Screenshots

| Evidence Panel | Evaluation Dashboard |
| --- | --- |
| ![Evidence Panel](./docs/images/evidence_panel.png) | ![Evaluation Dashboard](./docs/images/evaluation_dashboard.png) |

| Mobile View | Dark Mode |
| --- | --- |
| ![Mobile View](./docs/images/mobile_view.png) | ![Dark Mode](./docs/images/dark_mode.png) |

## Documentation

- [API Reference](./docs/API.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)
- [Demo Script](./docs/DEMO_SCRIPT.md)

## Contributing

Please see [CONTRIBUTING.md](./CONTRIBUTING.md) for details on our code of conduct, and the process for submitting pull requests to us.

## License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.
