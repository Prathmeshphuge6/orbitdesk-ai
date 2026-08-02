"""
Response Parser

Parses, cleans, and validates the JSON output from the LLM.
Includes logic to retry generation once if the output is malformed.
"""
import json
from typing import Dict, Any, Tuple

from src.llm.base import BaseLLM
from src.logger import get_logger

logger = get_logger(__name__)

class ResponseParser:
    """Parses and validates LLM JSON output with fallback retries."""
    
    def __init__(self, llm: BaseLLM):
        self.llm = llm
        
    def _clean_json(self, raw: str) -> str:
        """Strips markdown formatting blocks from LLM output."""
        raw = raw.strip()
        if raw.startswith("```json"):
            raw = raw[7:]
        elif raw.startswith("```"):
            raw = raw[3:]
            
        if raw.endswith("```"):
            raw = raw[:-3]
            
        return raw.strip()
        
    def parse(self, raw_response: str) -> Dict[str, Any]:
        """
        Parses and validates the raw text as JSON.
        Throws ValueError if parsing fails or required keys are missing.
        """
        cleaned = self._clean_json(raw_response)
        
        try:
            data = json.loads(cleaned)
        except json.JSONDecodeError as e:
            raise ValueError(f"Failed to decode JSON: {e}")
            
        required_fields = ["answer", "citations", "reasoning"]
        for field in required_fields:
            if field not in data:
                raise ValueError(f"Missing required field in JSON: {field}")
                
        # Inject default confidence if the model omitted it
        if "confidence" not in data:
            data["confidence"] = 1.0
            
        return data

    def generate_and_parse(self, prompt: str) -> Tuple[Dict[str, Any], str]:
        """
        Executes the LLM generation and attempts to parse the JSON.
        Retries exactly once upon failure.
        """
        logger.info("Executing generation request...")
        raw_response = self.llm.generate(prompt)
        
        try:
            parsed = self.parse(raw_response)
            return parsed, raw_response
        except ValueError as e:
            logger.warning(f"First parse attempt failed: {e}. Retrying once...")
            
            retry_prompt = (
                prompt + 
                "\n\nERROR: Your previous response was invalid JSON or missing fields. "
                f"Validation error: {e}. Please try again, outputting ONLY valid JSON."
            )
            
            raw_response_retry = self.llm.generate(retry_prompt)
            
            try:
                parsed = self.parse(raw_response_retry)
                logger.info("Retry successful.")
                return parsed, raw_response_retry
            except ValueError as retry_e:
                logger.error(f"Retry parse attempt failed: {retry_e}.")
                raise ValueError(f"Failed to generate valid JSON after retry. Errors: {e} | {retry_e}")
