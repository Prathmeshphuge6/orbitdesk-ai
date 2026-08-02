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
    """Configures and returns the FastAPI application instance."""
    app = FastAPI(
        title="OrbitDesk AI Support API",
        description="Local-first AI support agent network.",
        version="1.0.0"
    )
    
    app.include_router(router)
    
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
