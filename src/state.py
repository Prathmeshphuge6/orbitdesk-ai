"""
Graph state definition for the LangGraph workflow.

This module defines the TypedDict representing the shared state
passed between all nodes in the workflow.
"""

from typing import TypedDict, List, Dict, Any, Optional

class GraphState(TypedDict):
    """
    Represents the shared state of the LangGraph workflow.
    
    Attributes:
        question: The user's input question.
        classification: The intent classification (e.g., answerable, out_of_scope).
        retrieved_docs: A list of relevant knowledge base documents.
        retrieved_cases: A list of relevant resolved cases.
        generation: The raw generated JSON string from the LLM.
        parsed_json: The dictionary representation of the generated JSON.
        errors: A list of validation or verification errors encountered.
        retry_count: The number of times verification has failed.
    """
    question: str
    classification: Optional[str]
    retrieved_docs: List[Any]  # Placeholder for LangChain Document objects
    retrieved_cases: List[Dict[str, Any]]
    generation: Optional[str]
    parsed_json: Optional[Dict[str, Any]]
    errors: List[str]
    retry_count: int
