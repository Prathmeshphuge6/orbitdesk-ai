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
            raise RuntimeError(f"Workflow execution failed: {e}")

    def get_evaluation_report(self) -> Dict[str, Any]:
        """Reads and returns the generated evaluation_report.json."""
        report_path = BASE_DIR / "storage" / "evaluation_report.json"
        if not report_path.exists():
            raise FileNotFoundError("Evaluation report not found. Please run the evaluation framework first.")
            
        with open(report_path, "r", encoding="utf-8") as f:
            return json.load(f)
            
    def get_metrics(self) -> Dict[str, Any]:
        """Returns just the top-level KPIs from the evaluation report."""
        report = self.get_evaluation_report()
        return {"metrics": report.get("metrics", {})}
