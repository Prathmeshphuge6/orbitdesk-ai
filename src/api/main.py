"""
FastAPI Main Application

Initializes the FastAPI application, mounts routes, and sets up
global middleware (logging) and exception handlers.
"""
import time
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from src.api.routes import router
from src.logger import get_logger

logger = get_logger(__name__)

def create_app() -> FastAPI:
    from contextlib import asynccontextmanager
    
    @asynccontextmanager
    async def lifespan(app: FastAPI):
        import json
        from src.graph.nodes import Nodes
        from src.graph.workflow import build_workflow
        from src.api.routes import _ai_service
        from src.llm.nvidia import NVIDIABuildLLM
        from src.retriever.retrieval_engine import RetrievalEngine
        from src.retriever.vector_index import VectorIndex
        from langchain_huggingface import HuggingFaceEmbeddings
        from src.config import config, BASE_DIR
        
        logger.info("Initializing LangGraph Workflow...")
        llm = NVIDIABuildLLM()
        
        # Paths
        chunks_path = BASE_DIR / "storage" / "processed_chunks.json"
        index_path = BASE_DIR / "storage" / "faiss_index.bin"
        metadata_path = BASE_DIR / "storage" / "faiss_metadata.json"
        
        vector_index = VectorIndex()
        
        if chunks_path.exists() and index_path.exists() and metadata_path.exists():
            logger.info("[OK] Knowledge Base Found")
            with open(chunks_path, "r", encoding="utf-8") as f:
                processed_chunks = json.load(f)
            vector_index.load(index_path, metadata_path)
        else:
            logger.warning("[WARN] Knowledge Base Missing")
            logger.warning("Please run 'python scripts/initialize.py' to build it.")
            processed_chunks = []
            import faiss
            vector_index.index = faiss.IndexFlatIP(vector_index.expected_dim)
            vector_index.metadata = []
        
        # Load Embeddings
        embedding_model = HuggingFaceEmbeddings(model_name=config.embedding_model_name)
        
        retrieval_engine = RetrievalEngine(vector_index, embedding_model, processed_chunks)
        nodes = Nodes(llm, retrieval_engine)
        workflow_app = build_workflow(nodes)
        _ai_service.set_app(workflow_app)

        # Expose upload service via app.state for dependency injection in routes
        from src.services.upload_service import UploadService
        app.state.upload_service = UploadService(retrieval_engine)
        logger.info("[OK] Upload Service initialized")

        yield
        logger.info("Shutting down...")

    app = FastAPI(
        title="OrbitDesk AI Support API",
        description="Local-first AI support agent network.",
        version="1.0.0",
        lifespan=lifespan
    )
    
    from fastapi.middleware.cors import CORSMiddleware

    app.include_router(router)
    
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    # 1. Global Exception Handlers
    @app.exception_handler(Exception)
    async def global_exception_handler(request: Request, exc: Exception):
        logger.error(f"Unhandled Exception on {request.url.path}: {exc}", exc_info=True)
        return JSONResponse(
            status_code=500,
            content={"detail": "Internal server error. Please check the logs."}
        )
        
    @app.exception_handler(ValueError)
    async def value_error_handler(request: Request, exc: ValueError):
        logger.warning(f"Value Error on {request.url.path}: {exc}")
        return JSONResponse(
            status_code=400,
            content={"detail": str(exc)}
        )
    
    # 2. Logging Middleware
    @app.middleware("http")
    async def log_requests(request: Request, call_next):
        start_time = time.time()
        logger.info(f"Incoming Request: {request.method} {request.url.path}")
        
        response = await call_next(request)
        
        process_time = time.time() - start_time
        logger.info(f"Completed Request: {request.method} {request.url.path} - Status: {response.status_code} - Time: {process_time:.4f}s")
        
        return response
        
    return app

app = create_app()
