"""
Unit tests for the Observability & Explainability Framework.
"""
import pytest
import json
from pathlib import Path
import tempfile

from src.observability.models import ExecutionTrace, SystemMetrics
from src.observability.tracer import Tracer
from src.observability.metrics import MetricsCollector
from src.observability.execution_trace import TraceLogger

@pytest.fixture
def mock_metrics_dir(monkeypatch):
    """Mocks the global METRICS_DIR and METRICS_FILE for isolated testing."""
    with tempfile.TemporaryDirectory() as d:
        path = Path(d)
        import src.observability.metrics as metrics_mod
        monkeypatch.setattr(metrics_mod, "METRICS_DIR", path)
        monkeypatch.setattr(metrics_mod, "METRICS_FILE", path / "system_metrics.json")
        yield path

@pytest.fixture
def mock_traces_dir(monkeypatch):
    """Mocks the global TRACES_DIR for isolated testing."""
    with tempfile.TemporaryDirectory() as d:
        path = Path(d)
        import src.observability.execution_trace as trace_mod
        monkeypatch.setattr(trace_mod, "TRACES_DIR", path)
        yield path

def test_trace_model_defaults():
    """Asserts Pydantic model populates default UUIDs and Timestamps automatically."""
    trace = ExecutionTrace(question="test?")
    assert trace.request_id is not None
    assert trace.question == "test?"
    assert trace.retrieval_time_ms == 0.0

def test_metrics_collector(mock_metrics_dir):
    """Tests the running average logic and JSON persistence of the MetricsCollector."""
    collector = MetricsCollector()
    assert collector.metrics.total_requests == 0
    
    t1 = ExecutionTrace(question="q1", total_latency_ms=100.0, final_status="success")
    t2 = ExecutionTrace(question="q2", total_latency_ms=200.0, final_status="failed")
    
    collector.update(t1)
    collector.update(t2)
    
    # Assert counts
    assert collector.metrics.total_requests == 2
    # Assert Running Average ( (100+200)/2 = 150 )
    assert collector.metrics.average_latency_ms == 150.0
    # Assert Success rate ( 1 success / 2 traces = 0.5 )
    assert collector.metrics.verification_success_rate == 0.5
    
    # Assert Reload persistence
    collector2 = MetricsCollector()
    assert collector2.metrics.total_requests == 2

def test_trace_logger(mock_traces_dir):
    """Tests writing an ExecutionTrace payload to the specific request UUID JSON file."""
    logger = TraceLogger()
    trace = ExecutionTrace(question="test_save")
    logger.save_trace(trace)
    
    expected_file = mock_traces_dir / f"request_{trace.request_id}.json"
    assert expected_file.exists()
    
    with open(expected_file, "r", encoding="utf-8") as f:
        data = json.load(f)
    assert data["question"] == "test_save"

def test_tracer(mock_metrics_dir, mock_traces_dir):
    """Simulates a graph execution stream through the Tracer object."""
    tracer = Tracer("how do I test?")
    tracer.log_start()
    
    # Simulate intent node
    tracer.record_node_event("intent", {"classification": "answerable"})
    assert tracer.trace.intent == "answerable"
    
    # Simulate retrieval node
    tracer.record_node_event("retrieval", {
        "retrieved_docs": [{"similarity_score": 0.9, "metadata_reference": {"document_id": "D1"}}]
    })
    assert tracer.trace.retrieved_chunks == 1
    assert tracer.trace.similarity_scores == [0.9]
    
    # Simulate completion
    tracer.log_completion({"retry_count": 0}, success=True)
    
    assert tracer.trace.final_status == "success"
    assert tracer.trace.total_latency_ms > 0
    
    # Validate trace was saved to mocked disk
    expected_file = mock_traces_dir / f"request_{tracer.trace.request_id}.json"
    assert expected_file.exists()
