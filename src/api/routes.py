"""
API Routes

Defines the REST endpoints for chat interaction, health checks,
knowledge base upload, and metric gathering.
Controller logic delegates entirely to AIService and UploadService.
"""
from fastapi import APIRouter, BackgroundTasks, Depends, File, HTTPException, Request, UploadFile
from src.api.schemas import (
    ChatRequest, ChatResponse, HealthResponse, MetricResponse, EvaluationReportResponse,
    UploadResponse, KnowledgeDocumentsResponse, KnowledgeStatsResponse,
    DeleteDocumentResponse, DocumentMetadata
)
from src.services.ai_service import AIService
from src.logger import get_logger

logger = get_logger(__name__)

router = APIRouter()

# Simple Dependency Injection for the AI Service
_ai_service = AIService()

def get_ai_service() -> AIService:
    return _ai_service

def get_upload_service(request: Request):
    """Retrieves the UploadService from app state (injected at startup)."""
    return request.app.state.upload_service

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
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/evaluation", response_model=EvaluationReportResponse)
async def get_evaluation(request: Request, service: AIService = Depends(get_ai_service)):
    """Returns the full evaluation report dynamically computed from traces."""
    logger.info(f"Received request for {request.url.path}")
    try:
        report = service.get_evaluation_report()
        if not report.get("metrics"):
            # Provide zeroed defaults if no data exists, instead of 404
            report["metrics"] = {
                "retrievalSuccessRate": 0, "citationAccuracy": 0, "jsonValidity": 0,
                "averageLatency": 0, "retryCount": 0, "escalationRate": 0, "questionsProcessed": 0
            }
        return EvaluationReportResponse(**report)
    except Exception as e:
        logger.error(f"Error serving evaluation report: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Evaluation data processing failed: {e}")

@router.get("/metrics", response_model=MetricResponse)
async def get_metrics(request: Request, service: AIService = Depends(get_ai_service)):
    """Returns just the core metrics from the evaluation report."""
    logger.info(f"Received request for {request.url.path}")
    try:
        metrics = service.get_metrics()
        if not metrics.get("metrics"):
             metrics["metrics"] = {
                "retrievalSuccessRate": 0, "citationAccuracy": 0, "jsonValidity": 0,
                "averageLatency": 0, "retryCount": 0, "escalationRate": 0, "questionsProcessed": 0
            }
        return MetricResponse(**metrics)
    except Exception as e:
        logger.error(f"Error serving metrics: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Metrics processing failed: {e}")

# ===========================================================================
# Knowledge Base Upload Endpoints
# ===========================================================================

MAX_UPLOAD_SIZE = 10 * 1024 * 1024  # 10 MB


@router.post("/upload", response_model=UploadResponse)
async def upload_document(
    background_tasks: BackgroundTasks,
    request: Request,
    file: UploadFile = File(...),
):
    """
    Accepts a PDF upload, validates it, and indexes it into the live FAISS index.
    Returns immediately with the initial status. Processing is synchronous here
    to guarantee the index is updated before the response is sent.
    """
    upload_service = get_upload_service(request)

    # Validate content type
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted.")

    content = await file.read()

    # Enforce size limit at the route layer as well
    if len(content) > MAX_UPLOAD_SIZE:
        raise HTTPException(
            status_code=413,
            detail=f"File too large: {len(content) // (1024*1024):.1f} MB. Maximum is 10 MB."
        )

    try:
        from src.retriever.pdf_extractor import PDFValidationError
        from src.services.upload_service import DuplicateDocumentError

        doc_meta = upload_service.ingest_pdf(content, file.filename)

        return UploadResponse(
            document_id=doc_meta["document_id"],
            filename=doc_meta["filename"],
            chunks_added=doc_meta["chunk_count"],
            status="indexed",
            message=f"✓ Document indexed successfully. {doc_meta['chunk_count']} chunks added.",
        )

    except DuplicateDocumentError as e:
        raise HTTPException(status_code=409, detail="Document already indexed.")
    except PDFValidationError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Upload failed for '{file.filename}': {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Indexing failed: {e}")


@router.get("/knowledge/documents", response_model=KnowledgeDocumentsResponse)
async def list_documents(request: Request):
    """Returns all indexed (non-deleted) document metadata."""
    upload_service = get_upload_service(request)
    all_docs = upload_service.load_documents()
    active_docs = [d for d in all_docs if d.get("status") != "deleted"]
    return KnowledgeDocumentsResponse(
        documents=[DocumentMetadata(**d) for d in active_docs]
    )


@router.get("/knowledge/stats", response_model=KnowledgeStatsResponse)
async def knowledge_stats(request: Request):
    """Returns aggregate knowledge base statistics."""
    upload_service = get_upload_service(request)
    stats = upload_service.get_stats()
    return KnowledgeStatsResponse(**stats)


@router.delete("/knowledge/document/{document_id}", response_model=DeleteDocumentResponse)
async def delete_document(document_id: str, request: Request):
    """Removes a document from the knowledge base metadata and chunks."""
    upload_service = get_upload_service(request)
    success = upload_service.delete_document(document_id)
    if not success:
        raise HTTPException(status_code=404, detail=f"Document '{document_id}' not found.")
    return DeleteDocumentResponse(success=True, message="Document removed from knowledge base.")
