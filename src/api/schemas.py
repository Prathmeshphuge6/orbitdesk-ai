"""
API Schemas

Defines the request and response Pydantic models for the FastAPI layer,
ensuring strict data validation at the API boundary.
"""
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

class ChatRequest(BaseModel):
    question: str = Field(..., description="The user's question to the AI.")

class Citation(BaseModel):
    source_id: str
    passage: Optional[str] = None

class ChatResponse(BaseModel):
    answer: str
    citations: List[Citation] = []
    confidence: float = 1.0
    intent: Optional[str] = None
    requires_human: bool = False

class HealthResponse(BaseModel):
    status: str
    version: str

class MetricResponse(BaseModel):
    metrics: Dict[str, Any]

class EvaluationReportResponse(BaseModel):
    metrics: Dict[str, Any]
    results: List[Dict[str, Any]]

# --- Knowledge Base Upload ---

class UploadResponse(BaseModel):
    document_id: str
    filename: str
    chunks_added: int
    status: str = "processing"
    message: str = ""

class DocumentMetadata(BaseModel):
    document_id: str
    filename: str
    sha256: str
    uploaded_at: str
    file_size: int
    page_count: int
    chunk_count: int
    embedding_model: str
    status: str

class KnowledgeDocumentsResponse(BaseModel):
    documents: List[DocumentMetadata]

class KnowledgeStatsResponse(BaseModel):
    documents: int
    pages: int
    chunks: int
    embeddings: int
    index_size: str
    last_updated: str

class DeleteDocumentResponse(BaseModel):
    success: bool
    message: str

