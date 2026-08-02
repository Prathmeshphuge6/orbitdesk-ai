"""
LangGraph Nodes (Phase 7)

Implementations for the individual steps in the support agent workflow:
Intent, Retrieval, Generation, and Verification.
"""
from typing import Dict, Any

from src.state import GraphState
from src.llm.base import BaseLLM
from src.llm.prompt import PromptBuilder
from src.llm.parser import ResponseParser
from src.retriever.retrieval_engine import RetrievalEngine
from src.logger import get_logger

logger = get_logger(__name__)

class Nodes:
    """Encapsulates all nodes for the LangGraph workflow."""
    
    def __init__(self, llm: BaseLLM, retrieval_engine: RetrievalEngine):
        self.llm = llm
        self.retrieval_engine = retrieval_engine
        self.parser = ResponseParser(llm)

    def intent_node(self, state: GraphState) -> GraphState:
        """Determines intent: answerable, clarification, out_of_scope, escalation."""
        question = state.get("question", "")
        logger.info(f"Classifying intent for question: {question}")
        
        prompt = f"""Classify the following user question into exactly one of these categories:
- answerable: general support question about product features.
- clarification: question is too vague or needs account details.
- out_of_scope: requesting refunds, legal advice, or unrelated topics.
- escalation: multiple repeated failures or billing disputes.

Question: {question}
Return ONLY the category name."""
        
        raw_intent = self.llm.generate(prompt).strip().lower()
        
        valid_intents = ["answerable", "clarification", "out_of_scope", "escalation"]
        classification = "answerable" 
        for intent in valid_intents:
            if intent in raw_intent:
                classification = intent
                break
                
        state["classification"] = classification
        
        # Set default safe state for non-answerable routes
        if classification == "clarification":
            state["parsed_json"] = {
                "answer": "Could you please provide more specific details about your workspace or connection?",
                "requires_human": False,
                "classification": "clarification"
            }
        elif classification == "out_of_scope":
            state["parsed_json"] = {
                "answer": "I am sorry, but I cannot assist with that request as it falls outside my support boundaries.",
                "requires_human": False,
                "classification": "out_of_scope"
            }
        elif classification == "escalation":
            state["parsed_json"] = {
                "answer": "I am escalating this issue to a human support agent.",
                "requires_human": True,
                "classification": "escalation"
            }
            
        # Ensure tracking fields exist
        if "errors" not in state:
            state["errors"] = []
        if "retry_count" not in state:
            state["retry_count"] = 0
            
        return state

    def retrieval_node(self, state: GraphState) -> GraphState:
        """Retrieves context using the RetrievalEngine."""
        logger.info("Retrieving documents...")
        results = self.retrieval_engine.retrieve(state["question"])
        state["retrieved_docs"] = results
        return state

    def generation_node(self, state: GraphState) -> GraphState:
        """Generates the JSON answer."""
        logger.info("Generating answer...")
        context_str = self.retrieval_engine.build_context(state.get("retrieved_docs", []))
        
        # Pass feedback loop context if we are retrying
        if state.get("errors") and state.get("retry_count", 0) > 0:
            context_str += f"\n\nCRITICAL WARNING: Your previous attempt failed verification. Errors: {state['errors'][-1]}. Fix this."
            
        prompt = PromptBuilder.build(state["question"], context_str, state)
        
        try:
            parsed, raw = self.parser.generate_and_parse(prompt)
            state["parsed_json"] = parsed
            state["generation"] = raw
        except ValueError as e:
            logger.error("JSON Parser failed completely.")
            state["errors"].append(str(e))
            state["parsed_json"] = None
            
        return state

    def verification_node(self, state: GraphState) -> GraphState:
        """Validates citations against retrieved chunks."""
        logger.info("Verifying generated answer citations...")
        
        if not state.get("parsed_json"):
            state["retry_count"] = state.get("retry_count", 0) + 1
            return state
            
        parsed = state["parsed_json"]
        retrieved_docs = state.get("retrieved_docs", [])
        valid_chunk_ids = {doc["chunk_id"] for doc in retrieved_docs}
        
        citations = parsed.get("citations", [])
        invalid_citations = []
        
        for citation in citations:
            sid = citation.get("source_id")
            if sid and sid not in valid_chunk_ids:
                invalid_citations.append(sid)
                
        if invalid_citations:
            error_msg = f"Hallucinated citations detected: {invalid_citations}. You MUST only use chunk IDs from the provided Context."
            logger.warning(error_msg)
            state["errors"].append(error_msg)
            state["retry_count"] = state.get("retry_count", 0) + 1
            # Invalidate JSON to force retry via conditional routing
            state["parsed_json"] = None
        else:
            logger.info("Verification passed successfully.")
            
        return state
