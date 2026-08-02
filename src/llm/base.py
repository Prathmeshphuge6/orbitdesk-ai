"""
BaseLLM Interface (Phase 6)

Abstract base class for all language model implementations.
"""
import abc

class BaseLLM(abc.ABC):
    """Abstract interface for LLM implementations."""
    
    @abc.abstractmethod
    def generate(self, prompt: str) -> str:
        """
        Generates a response from the LLM based on the given prompt.
        
        Args:
            prompt (str): The final formatted prompt string.
            
        Returns:
            str: The raw generated string from the model.
        """
        pass
