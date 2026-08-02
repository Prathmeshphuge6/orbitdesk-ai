"""
Unit tests for Evaluation Framework.
"""
import pytest
import tempfile
import json
from pathlib import Path
from src.evaluation.evaluator import Evaluator

class MockApp:
    """Mocks the compiled LangGraph application for speed testing."""
    def invoke(self, state):
        q = state["question"]
        if "escalate" in q:
            state["classification"] = "escalation"
        elif "fail" in q:
            state["classification"] = "answerable"
            state["errors"] = ["hallucination"]
            state["parsed_json"] = None
            state["retry_count"] = 1
        else:
            state["classification"] = "answerable"
            state["retrieved_docs"] = [
                {"chunk_id": "c1", "similarity_score": 0.8},
                {"chunk_id": "c2", "similarity_score": 0.9}
            ]
            state["parsed_json"] = {
                "answer": "ok",
                "citations": [{"source_id": "c1"}]
            }
        return state

@pytest.fixture
def evaluator():
    return Evaluator(MockApp())

def test_load_questions(evaluator):
    """Tests loading the questions array from JSON."""
    with tempfile.NamedTemporaryFile("w", delete=False) as f:
        json.dump([{"question": "test"}], f)
        temp_path = Path(f.name)
        
    questions = evaluator.load_questions(temp_path)
    assert len(questions) == 1
    assert questions[0]["question"] == "test"
    
def test_evaluation_metrics(evaluator):
    """Tests executing mock questions and validating KPI extraction algorithms."""
    questions = [
        {"question": "normal question"},
        {"question": "escalate please"},
        {"question": "fail this one"}
    ]
    
    evaluator.run_evaluation(questions)
    
    with tempfile.TemporaryDirectory() as temp_dir:
        out_path = Path(temp_dir) / "evaluation_report.json"
        report = evaluator.generate_report(out_path)
        
        metrics = report["metrics"]
        
        assert metrics["total_questions_processed"] == 3
        # 2 answerable, 1 succeeded retrieval (the fail one didn't get docs in mock)
        assert metrics["Retrieval Success Rate"] == 0.5
        # 1 valid citation out of 1 total citations across all answers
        assert metrics["Citation Accuracy"] == 1.0
        # 1 out of 3 had valid parsed JSON
        assert metrics["JSON Validity Rate"] == round(1/3, 4)
        # 1 out of 3 triggered a retry
        assert metrics["Retry Percentage"] == round(1/3, 4)
        # 1 out of 3 was escalation
        assert metrics["Escalation Rate"] == round(1/3, 4)
        
        # Test physical file was written
        assert out_path.exists()
