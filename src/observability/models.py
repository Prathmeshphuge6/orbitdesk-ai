"""
Observability Models (Phase 10)

Defines the Pydantic schemas for execution traces and system metrics.
"""
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
import uuid

class ExecutionTrace(BaseModel):
    """Represents a complete execution trace of a single API request."""
    request_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    timestamp: str = Field(default_factory=lambda: datetime.utcnow().isoformat())
    question: str
    intent: Optional[str] = None
    retrieved_chunks: int = 0
    retrieved_documents: List[str] = []
    similarity_scores: List[float] = []
    retrieval_time_ms: float = 0.0
    generation_time_ms: float = 0.0
    verification_time_ms: float = 0.0
    retry_count: int = 0
    total_latency_ms: float = 0.0
    final_status: str = "pending"

class SystemMetrics(BaseModel):
    """Represents globally aggregated metrics across all requests."""
    total_requests: int = 0
    average_latency_ms: float = 0.0
    average_retrieval_time_ms: float = 0.0
    average_generation_time_ms: float = 0.0
    average_similarity: float = 0.0
    verification_success_rate: float = 0.0
    retry_rate: float = 0.0
