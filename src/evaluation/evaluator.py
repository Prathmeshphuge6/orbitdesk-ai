"""
Evaluation Framework (Phase 8)

Automates the execution of sample questions through the compiled LangGraph,
captures detailed metrics, and calculates aggregate KPIs like retrieval success,
citation accuracy, and latency.
"""
import json
import time
from pathlib import Path
from typing import List, Dict, Any

from src.logger import get_logger
from src.config import BASE_DIR

logger = get_logger(__name__)

class Evaluator:
    """Executes evaluation batches and calculates performance metrics."""
    
    def __init__(self, workflow_app):
        """
        Initializes the evaluator with a compiled LangGraph application.
        """
        self.app = workflow_app
        self.results = []
        
    def load_questions(self, filepath: Path) -> List[Dict[str, Any]]:
        """Loads the sample questions payload."""
        if not filepath.exists():
            raise FileNotFoundError(f"Questions file not found: {filepath}")
        with open(filepath, "r", encoding="utf-8") as f:
            return json.load(f)
            
    def run_evaluation(self, questions: List[Dict[str, Any]]) -> None:
        """Executes the workflow for every question and captures runtime metrics."""
        self.results = []
        
        for idx, item in enumerate(questions):
            q_text = item.get("question", "")
            if not q_text:
                continue
                
            logger.info(f"Evaluating Question {idx+1}/{len(questions)}: {q_text}")
            
            initial_state = {
                "question": q_text,
                "classification": None,
                "retrieved_docs": [],
                "retrieved_cases": [],
                "generation": None,
                "parsed_json": None,
                "errors": [],
                "retry_count": 0
            }
            
            start_time = time.time()
            try:
                # Invoke the LangGraph workflow
                final_state = self.app.invoke(initial_state)
            except Exception as e:
                logger.error(f"Workflow failed completely for question: {q_text}. Error: {e}")
                final_state = initial_state
                final_state["errors"].append(str(e))
                
            latency = time.time() - start_time
            
            # Extract state metrics
            intent = final_state.get("classification")
            docs = final_state.get("retrieved_docs", [])
            retries = final_state.get("retry_count", 0)
            parsed_json = final_state.get("parsed_json")
            errors = final_state.get("errors", [])
            
            similarities = [doc.get("similarity_score", 0.0) for doc in docs]
            avg_sim = sum(similarities) / len(similarities) if similarities else 0.0
            
            # Assess verification pass/fail status
            verification_status = "passed" if parsed_json is not None and not errors else "failed"
            
            result_record = {
                "question": q_text,
                "latency_seconds": round(latency, 3),
                "intent": intent,
                "retrieved_chunks_count": len(docs),
                "average_similarity": round(avg_sim, 4),
                "retries": retries,
                "verification_status": verification_status,
                "final_json": parsed_json,
                "errors": errors
            }
            
            self.results.append(result_record)
            
    def generate_report(self, output_path: Path) -> Dict[str, Any]:
        """Calculates required aggregate KPIs and writes to JSON."""
        total = len(self.results)
        if total == 0:
            logger.warning("No results to generate report.")
            return {}
            
        answerable_count = 0
        retrieval_successes = 0
        json_valid = 0
        retry_count_total = 0
        escalation_count = 0
        total_latency = 0.0
        total_sim = 0.0
        
        total_citations = 0
        valid_citations = 0
        
        for r in self.results:
            total_latency += r["latency_seconds"]
            total_sim += r["average_similarity"]
            
            if r["intent"] == "answerable":
                answerable_count += 1
                if r["retrieved_chunks_count"] > 0:
                    retrieval_successes += 1
                    
            if r["final_json"] is not None:
                json_valid += 1
                
                # Citation accuracy logic: Since the verification node strips parsed_json
                # if citations are hallucinated, any existing parsed_json means citations
                # passed the Graph's strict verification.
                citations = r["final_json"].get("citations", [])
                total_citations += len(citations)
                if not r["errors"]:
                    valid_citations += len(citations)
                    
            if r["retries"] > 0:
                retry_count_total += 1
                
            if r["intent"] == "escalation":
                escalation_count += 1
                
        metrics = {
            "total_questions_processed": total,
            "Retrieval Success Rate": round(retrieval_successes / answerable_count if answerable_count > 0 else 0.0, 4),
            "Citation Accuracy": round(valid_citations / total_citations if total_citations > 0 else 1.0, 4),
            "JSON Validity Rate": round(json_valid / total, 4),
            "Retry Percentage": round(retry_count_total / total, 4),
            "Average Latency": round(total_latency / total, 4),
            "Average Similarity": round(total_sim / total, 4),
            "Escalation Rate": round(escalation_count / total, 4),
        }
        
        report = {
            "metrics": metrics,
            "results": self.results
        }
        
        output_path.parent.mkdir(parents=True, exist_ok=True)
        with open(output_path, "w", encoding="utf-8") as f:
            json.dump(report, f, indent=2)
            
        logger.info(f"Evaluation report generated and saved to {output_path}")
        return report
