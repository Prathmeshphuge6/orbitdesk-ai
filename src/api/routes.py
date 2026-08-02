"""
API Routes

Defines the REST endpoints for chat interaction, health checks,
and metric gathering. Controller logic delegates entirely to the AIService.
"""
from fastapi import APIRouter, HTTPException, Depends
from src.api.schemas import ChatRequest, ChatResponse, HealthResponse, MetricResponse, EvaluationReportResponse
from src.services.ai_service import AIService
from src.logger import get_logger

logger = get_logger(__name__)

router = APIRouter()

# Simple Dependency Injection for the AI Service
_ai_service = AIService()

def get_ai_service() -> AIService:
    return _ai_service

@router.get("/health", response_model=HealthResponse)
async def health_check():
    """Returns the basic health status of the API."""
    return HealthResponse(status="ok", version="1.0.0")

@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest, service: AIService = Depends(get_ai_service)):
    """Executes a chat question through the AI workflow."""
    try:
        result = service.process_chat(request.question)
        return ChatResponse(**result)
    except Exception as e:
        logger.error(f"Chat route error: {e}")
        # The global exception handler will also catch this, but we wrap known errors explicitly
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/evaluation", response_model=EvaluationReportResponse)
async def get_evaluation(service: AIService = Depends(get_ai_service)):
    """Returns the full evaluation report."""
    try:
        report = service.get_evaluation_report()
        return EvaluationReportResponse(**report)
    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/metrics", response_model=MetricResponse)
async def get_metrics(service: AIService = Depends(get_ai_service)):
    """Returns just the core metrics from the evaluation report."""
    try:
        metrics = service.get_metrics()
        return MetricResponse(**metrics)
    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
