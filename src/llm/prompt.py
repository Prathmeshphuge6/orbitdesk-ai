"""
Prompt Builder

Constructs the final prompt passed to the LLM by combining
conversation state, retrieved context, and the user question.
"""
from typing import Dict, Any
from src.logger import get_logger

logger = get_logger(__name__)

class PromptBuilder:
    """Builds the final prompt string."""
    
    @staticmethod
    def build(question: str, context: str, state: Dict[str, Any]) -> str:
        """
        Combines inputs into a strictly formatted prompt directing
        the LLM to return valid JSON.
        """
        logger.info("Building LLM prompt...")
        
        classification = state.get("classification", "answerable")
        
        prompt = f"""You are the OrbitDesk AI Support Agent.
Answer the user's question using ONLY the provided context. Do not invent information.

Output your response strictly as valid JSON matching this schema exactly:
{{
  "answer": "string (the final response to the user)",
  "citations": [
    {{"source_id": "string (the Chunk ID)", "passage": "string (the exact relevant text)"}}
  ],
  "confidence": float (0.0 to 1.0),
  "reasoning": "string (internal reasoning for your answer)"
}}

State Information:
Intent Classification: {classification}

Context:
{context}

User Question:
{question}
"""
        return prompt
