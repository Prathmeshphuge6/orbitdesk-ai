"""
LangGraph Workflow Orchestration (Phase 7)

Compiles the nodes into a state graph with conditional edge routing.
"""
from langgraph.graph import StateGraph, END
from typing import Literal

from src.state import GraphState
from src.graph.nodes import Nodes
from src.logger import get_logger

logger = get_logger(__name__)

def route_intent(state: GraphState) -> Literal["retrieval", "end"]:
    """
    Routes based on the classified intent.
    Only 'answerable' questions proceed to Retrieval.
    """
    classification = state.get("classification")
    if classification == "answerable":
        return "retrieval"
    return "end"

def route_verification(state: GraphState) -> Literal["generation", "end"]:
    """
    Routes back to generation if verification failed, up to 1 retry.
    """
    if state.get("parsed_json") is not None:
        return "end"
        
    if state.get("retry_count", 0) < 1:
        logger.info("Verification failed. Routing back to generation for retry.")
        return "generation"
        
    logger.warning("Max retries reached. Ending workflow with failure state.")
    return "end"

def build_workflow(nodes: Nodes):
    """
    Compiles the LangGraph architecture.
    """
    logger.info("Building LangGraph workflow...")
    
    workflow = StateGraph(GraphState)
    
    # 1. Add Nodes
    workflow.add_node("intent", nodes.intent_node)
    workflow.add_node("retrieval", nodes.retrieval_node)
    workflow.add_node("generation", nodes.generation_node)
    workflow.add_node("verification", nodes.verification_node)
    
    # 2. Set Entry Point
    workflow.set_entry_point("intent")
    
    # 3. Edges
    workflow.add_conditional_edges(
        "intent",
        route_intent,
        {
            "retrieval": "retrieval",
            "end": END
        }
    )
    
    workflow.add_edge("retrieval", "generation")
    workflow.add_edge("generation", "verification")
    
    workflow.add_conditional_edges(
        "verification",
        route_verification,
        {
            "generation": "generation",
            "end": END
        }
    )
    
    return workflow.compile()
