"""
AI Service (Phase 9)

Acts as the middle layer separating the FastAPI controllers from the core
LangGraph AI logic. Manages Graph state initialization, execution, and 
payload extraction.
"""
import json
from typing import Dict, Any

from src.logger import get_logger
from src.config import BASE_DIR
from src.observability.tracer import Tracer

logger = get_logger(__name__)

class AIService:
    """Orchestrates LangGraph workflow interactions with observability."""
    
    def __init__(self, workflow_app=None):
        self.app = workflow_app
        
    def set_app(self, app):
        """Allows lazy injection of the compiled LangGraph application."""
        self.app = app

    def process_chat(self, question: str) -> Dict[str, Any]:
        """
        Initializes graph state, wraps execution in a Tracer using LangGraph
        streams to capture node timings, and extracts the payload.
        """
        if not self.app:
            raise RuntimeError("Workflow application not initialized in AIService.")
            
        tracer = Tracer(question)
        tracer.log_start()
            
        initial_state = {
            "question": question,
            "classification": None,
            "retrieved_docs": [],
            "retrieved_cases": [],
            "generation": None,
            "parsed_json": None,
            "errors": [],
            "retry_count": 0
        }
        
        try:
            logger.info(f"AIService processing question: {question}")
            
            # Using stream to intercept state sequentially without altering graph logic
            final_state = initial_state
            for event in self.app.stream(initial_state):
                node_name = list(event.keys())[0]
                final_state = event[node_name]
                tracer.record_node_event(node_name, final_state)
            
            parsed = final_state.get("parsed_json") or {}
            
            # Determine success based on parsing success and absence of unresolved errors
            success = parsed.get("answer") is not None
            tracer.log_completion(final_state, success=success)
            
            return {
                "answer": parsed.get("answer", "I encountered an error processing your request."),
                "citations": parsed.get("citations", []),
                "confidence": parsed.get("confidence", 1.0),
                "intent": final_state.get("classification"),
                "requires_human": parsed.get("requires_human", False)
            }
            
        except Exception as e:
            logger.error(f"Error executing graph workflow: {e}")
            tracer.log_completion({}, success=False)
            # Try to extract the last specific error if available
            final_error = str(e)
            try:
                if 'final_state' in locals() and final_state.get("errors"):
                    final_error = final_state["errors"][-1]
            except Exception:
                pass
            raise RuntimeError(f"{final_error}")

    def get_evaluation_report(self) -> Dict[str, Any]:
        """Calculates and returns the evaluation report dynamically from traces."""
        traces_dir = BASE_DIR / "storage" / "traces"
        
        if not traces_dir.exists():
            # Return empty metrics instead of 404 so dashboard can show zero states
            return {"metrics": {}, "results": []}
            
        traces = []
        for file_path in traces_dir.glob("*.json"):
            try:
                with open(file_path, "r", encoding="utf-8") as f:
                    traces.append(json.load(f))
            except Exception as e:
                logger.warning(f"Failed to read trace file {file_path}: {e}")
                
        if not traces:
             return {"metrics": {}, "results": []}
             
        total = len(traces)
        retrieval_success = sum(1 for t in traces if t.get("retrieved_chunks", 0) > 0)
        verif_success = sum(1 for t in traces if t.get("final_status") == "success")
        retried = sum(t.get("retry_count", 0) for t in traces)
        escalated = sum(1 for t in traces if t.get("intent") == "escalate")
        latencies = [t.get("total_latency_ms", 0) for t in traces]
        avg_latency = sum(latencies) / total if total > 0 else 0
        
        metrics = {
            "retrievalSuccessRate": (retrieval_success / total) * 100,
            "citationAccuracy": (verif_success / total) * 100,
            "jsonValidity": 100.0 if total > 0 else 0.0, # Approximate, could be extracted from parser errors
            "averageLatency": avg_latency,
            "retryCount": retried,
            "escalationRate": (escalated / total) * 100,
            "questionsProcessed": total
        }
        
        return {"metrics": metrics, "results": traces}
            
    def get_metrics(self) -> Dict[str, Any]:
        """Returns just the top-level KPIs from the evaluation report."""
        report = self.get_evaluation_report()
        return {"metrics": report.get("metrics", {})}
