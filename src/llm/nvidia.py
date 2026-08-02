"""
NVIDIA LLM Implementation

Concrete implementation of BaseLLM using the NVIDIA API 
for Gemma-4-31B-IT.
"""
import json
import urllib.request
import urllib.error
from src.llm.base import BaseLLM
from src.config import config
from src.logger import get_logger

logger = get_logger(__name__)

class NVIDIABuildLLM(BaseLLM):
    """Implementation of BaseLLM using NVIDIA's API."""
    
    def __init__(self):
        self.api_key = config.nvidia_api_key
        if not self.api_key:
            logger.warning("NVIDIA_API_KEY is not set. API calls will fail.")
            
        self.model = config.nvidia_model
        self.base_url = "https://integrate.api.nvidia.com/v1/chat/completions"
        
    def generate(self, prompt: str) -> str:
        """
        Sends the prompt to the NVIDIA API and returns the generated text.
        Utilizes urllib to avoid introducing unnecessary dependencies.
        """
        logger.info(f"Sending request to NVIDIA API using model {self.model}...")
        
        data = {
            "model": self.model,
            "messages": [{"role": "user", "content": prompt}],
            "temperature": 0.2,
            "max_tokens": 1024
        }
        req_data = json.dumps(data).encode("utf-8")
        
        req = urllib.request.Request(
            self.base_url,
            data=req_data,
            headers={
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json"
            }
        )
        
        try:
            with urllib.request.urlopen(req, timeout=30) as response:
                result = json.loads(response.read().decode("utf-8"))
                return result["choices"][0]["message"]["content"]
        except urllib.error.URLError as e:
            logger.error(f"NVIDIA API Error: {e}")
            raise
