"""
Unit tests for the LLM Service Layer.
"""
import pytest
from src.llm.base import BaseLLM
from src.llm.prompt import PromptBuilder
from src.llm.parser import ResponseParser

class MockLLM(BaseLLM):
    """Mocks the LLM to return predefined responses sequentially."""
    def __init__(self, responses):
        self.responses = responses
        self.call_count = 0
        
    def generate(self, prompt: str) -> str:
        response = self.responses[self.call_count]
        self.call_count += 1
        return response


def test_prompt_builder():
    """Tests that the PromptBuilder injects state and context correctly."""
    prompt = PromptBuilder.build(
        question="How to export?",
        context="Document: 1\nText: Click export.",
        state={"classification": "answerable"}
    )
    
    assert "How to export?" in prompt
    assert "Click export." in prompt
    assert "answerable" in prompt
    assert "strict" in prompt.lower() or "strictly" in prompt.lower()


def test_parser_success():
    """Tests parsing a standard, well-formed markdown JSON response."""
    valid_json = '```json\n{"answer": "yes", "citations": [], "reasoning": "none", "confidence": 0.9}\n```'
    llm = MockLLM([valid_json])
    parser = ResponseParser(llm)
    
    parsed, raw = parser.generate_and_parse("mock_prompt")
    
    assert parsed["answer"] == "yes"
    assert parsed["confidence"] == 0.9
    assert llm.call_count == 1


def test_parser_retry_success():
    """Tests the retry mechanism successfully recovering from a malformed response."""
    invalid_json = "Here is the answer: yes"
    valid_json = '{"answer": "yes", "citations": [], "reasoning": "recovered"}'
    
    llm = MockLLM([invalid_json, valid_json])
    parser = ResponseParser(llm)
    
    parsed, raw = parser.generate_and_parse("mock_prompt")
    
    assert parsed["reasoning"] == "recovered"
    # Fallback confidence should be injected since it wasn't in the valid_json
    assert parsed["confidence"] == 1.0
    # Assert retry actually occurred
    assert llm.call_count == 2


def test_parser_retry_failure():
    """Tests that a failure on both the initial attempt and the retry raises an exception."""
    invalid_json_1 = "Broken json"
    invalid_json_2 = '{"answer": "Missing citations and reasoning"}'
    
    llm = MockLLM([invalid_json_1, invalid_json_2])
    parser = ResponseParser(llm)
    
    with pytest.raises(ValueError, match="Failed to generate valid JSON"):
        parser.generate_and_parse("mock_prompt")
        
    assert llm.call_count == 2
