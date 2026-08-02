"""
Tracer Orchestrator

Injectable tracer that wraps graph execution, handles stopwatch timings 
between nodes, triggers structured logging, and flushes data to metrics/traces.
"""
import time
from typing import Dict, Any

from src.observability.models import ExecutionTrace
from src.observability.request_logger import RequestLogger
from src.observability.execution_trace import TraceLogger
from src.observability.metrics import MetricsCollector

class Tracer:
    """Manages the full observability lifecycle for a single API request."""
    
    def __init__(self, question: str):
        self.trace = ExecutionTrace(question=question)
        self.trace_logger = TraceLogger()
        self.metrics_collector = MetricsCollector()
        self.start_time = time.time()
        self.last_time = self.start_time
        
    def log_start(self):
        """Triggered when the request hits the API boundary."""
        RequestLogger.log_start(self.trace.request_id)
        
    def record_node_event(self, node_name: str, state: Dict[str, Any]):
        """
        Records state metrics after a LangGraph node executes, calculating
        the precise time delta since the last node finished.
        """
        now = time.time()
        delta_ms = (now - self.last_time) * 1000.0
        self.last_time = now
        
        if node_name == "intent":
            RequestLogger.log_intent(self.trace.request_id)
            self.trace.intent = state.get("classification")
            
        elif node_name == "retrieval":
            RequestLogger.log_retrieval(self.trace.request_id)
            self.trace.retrieval_time_ms += delta_ms
            
            docs = state.get("retrieved_docs", [])
            self.trace.retrieved_chunks = len(docs)
            self.trace.retrieved_documents = list({
                d.get("metadata_reference", {}).get("document_id") for d in docs
            })
            self.trace.similarity_scores = [float(d.get("similarity_score", 0.0)) for d in docs]
            
        elif node_name == "generation":
            RequestLogger.log_generation(self.trace.request_id)
            self.trace.generation_time_ms += delta_ms
            
        elif node_name == "verification":
            RequestLogger.log_verification(self.trace.request_id)
            self.trace.verification_time_ms += delta_ms
            self.trace.retry_count = state.get("retry_count", 0)

    def log_completion(self, final_state: Dict[str, Any], success: bool):
        """Finalizes timestamps, saves the trace, and updates rolling metrics."""
        now = time.time()
        self.trace.total_latency_ms = (now - self.start_time) * 1000.0
        self.trace.final_status = "success" if success else "failed"
        
        if final_state and "retry_count" in final_state:
            self.trace.retry_count = final_state.get("retry_count", 0)
            
        RequestLogger.log_completion(self.trace.request_id, self.trace.final_status)
        
        # Flush to disk
        self.trace_logger.save_trace(self.trace)
        self.metrics_collector.update(self.trace)
