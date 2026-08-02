"""
Unit tests for the LangGraph Workflow layer.
"""
import pytest
from src.graph.nodes import Nodes
from src.graph.workflow import route_intent, route_verification, build_workflow

class MockLLM:
    def __init__(self, responses):
        self.responses = responses
        self.idx = 0
    def generate(self, prompt: str) -> str:
        r = self.responses[self.idx]
        self.idx = min(self.idx + 1, len(self.responses) - 1)
        return r

class MockRetrievalEngine:
    def retrieve(self, query):
        return [{"chunk_id": "valid_chunk", "metadata_reference": {}}]
    def build_context(self, results):
        return "Mock Context"

def test_route_intent():
    """Tests the intent routing logic."""
    assert route_intent({"classification": "answerable"}) == "retrieval"
    assert route_intent({"classification": "clarification"}) == "end"
    assert route_intent({"classification": "escalation"}) == "end"

def test_route_verification():
    """Tests the retry routing logic based on retry_count limits."""
    # Pass case
    assert route_verification({"parsed_json": {"answer": "yes"}, "retry_count": 0}) == "end"
    
    # Needs retry
    assert route_verification({"parsed_json": None, "retry_count": 0}) == "generation"
    
    # Max retry (limit is 1 retry, so count of 1 means it has retried already)
    assert route_verification({"parsed_json": None, "retry_count": 1}) == "end"

def test_verification_node_detects_hallucinations():
    """Tests that verification invalidates citations not in retrieved_docs."""
    llm = MockLLM([])
    retrieval = MockRetrievalEngine()
    nodes = Nodes(llm, retrieval)
    
    state = {
        "retrieved_docs": [{"chunk_id": "valid_chunk"}],
        "parsed_json": {
            "citations": [{"source_id": "hallucinated_chunk"}]
        },
        "errors": [],
        "retry_count": 0
    }
    
    new_state = nodes.verification_node(state)
    
    assert new_state["parsed_json"] is None
    assert new_state["retry_count"] == 1
    assert len(new_state["errors"]) == 1
    assert "hallucinated_chunk" in new_state["errors"][0]

def test_graph_compilation_and_execution():
    """Tests an end-to-end traversal of an answerable graph state."""
    valid_json = '```json\n{"answer": "yes", "citations": [{"source_id": "valid_chunk"}], "reasoning": "none"}\n```'
    llm = MockLLM(["answerable", valid_json])
    retrieval = MockRetrievalEngine()
    nodes = Nodes(llm, retrieval)
    
    graph = build_workflow(nodes)
    
    initial_state = {
        "question": "test question?",
        "classification": None,
        "retrieved_docs": [],
        "retrieved_cases": [],
        "generation": None,
        "parsed_json": None,
        "errors": [],
        "retry_count": 0
    }
    
    final_state = graph.invoke(initial_state)
    
    # Intent Node ran correctly
    assert final_state["classification"] == "answerable"
    
    # Retrieval ran correctly
    assert len(final_state["retrieved_docs"]) == 1
    
    # Verification passed
    assert final_state["parsed_json"]["answer"] == "yes"
    assert final_state["retry_count"] == 0
