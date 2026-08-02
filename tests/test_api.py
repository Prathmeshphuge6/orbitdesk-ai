"""
Unit tests for the FastAPI Layer.
"""
import pytest
import json
from fastapi.testclient import TestClient
from pathlib import Path

from src.api.main import app
from src.api.routes import get_ai_service
from src.services.ai_service import AIService
from src.config import BASE_DIR

client = TestClient(app)

class MockApp:
    """Mocks the LangGraph application for API testing."""
    def invoke(self, state):
        state["classification"] = "answerable"
        state["parsed_json"] = {
            "answer": "Yes, tested successfully.",
            "citations": [{"source_id": "c1", "passage": "success"}],
            "confidence": 0.99,
            "requires_human": False
        }
        return state

def override_ai_service():
    """Injects the mocked AIService into the FastAPI dependency graph."""
    service = AIService(MockApp())
    return service

app.dependency_overrides[get_ai_service] = override_ai_service

def test_health_endpoint():
    """Tests that the health endpoint returns 200 OK."""
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"

def test_chat_endpoint():
    """Tests the main POST /chat endpoint orchestration."""
    payload = {"question": "Did the test work?"}
    response = client.post("/chat", json=payload)
    
    assert response.status_code == 200
    data = response.json()
    assert data["answer"] == "Yes, tested successfully."
    assert data["intent"] == "answerable"
    assert data["confidence"] == 0.99

@pytest.fixture
def fake_evaluation_report():
    """Generates a temporary evaluation_report.json file for testing."""
    storage = BASE_DIR / "storage"
    storage.mkdir(parents=True, exist_ok=True)
    report_path = storage / "evaluation_report.json"
    
    mock_data = {
        "metrics": {"Retrieval Success Rate": 1.0},
        "results": []
    }
    with open(report_path, "w") as f:
        json.dump(mock_data, f)
        
    yield report_path
    
    if report_path.exists():
        report_path.unlink()

def test_evaluation_and_metrics_endpoints(fake_evaluation_report):
    """Tests the GET /evaluation and GET /metrics endpoints."""
    res_eval = client.get("/evaluation")
    assert res_eval.status_code == 200
    assert "metrics" in res_eval.json()
    
    res_metrics = client.get("/metrics")
    assert res_metrics.status_code == 200
    assert res_metrics.json()["metrics"]["Retrieval Success Rate"] == 1.0
