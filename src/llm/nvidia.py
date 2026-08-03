"""
NVIDIA LLM Implementation

Concrete implementation of BaseLLM using the NVIDIA API 
for Gemma-4-31B-IT, with startup validation, model fallback,
and improved error reporting.
"""
import json
import urllib.request
import urllib.error
from src.llm.base import BaseLLM
from src.config import config
from src.logger import get_logger

logger = get_logger(__name__)

# Ordered fallback models - tries each in sequence if the primary fails
FALLBACK_MODELS = [
    "google/gemma-4-31b-it",
    "meta/llama-3.1-8b-instruct",
    "meta/llama-3.2-3b-instruct",
]

class NVIDIABuildLLM(BaseLLM):
    """Implementation of BaseLLM using NVIDIA's API with robust error handling."""
    
    def __init__(self):
        raw_key = config.nvidia_api_key
        
        # Guard: strip accidental "Bearer " prefix that may appear in .env values
        if raw_key.startswith("Bearer "):
            logger.warning("NVIDIA_API_KEY contained 'Bearer ' prefix — stripping it automatically.")
            raw_key = raw_key[len("Bearer "):]
        
        # Guard: strip surrounding quotes that may appear in .env values
        raw_key = raw_key.strip('"').strip("'")
        
        self.api_key = raw_key
        self.base_url = "https://integrate.api.nvidia.com/v1/chat/completions"
        
        if not self.api_key:
            logger.warning("⚠ NVIDIA_API_KEY is not set. Chat requests will fail.")
        elif not self.api_key.startswith("nvapi-"):
            logger.warning(f"⚠ NVIDIA_API_KEY does not look like a valid key (expected 'nvapi-...')")
        else:
            logger.info("✓ NVIDIA API Key Loaded")
        
        # Select and validate model
        self.model = self._resolve_model(config.nvidia_model)
        logger.info(f"✓ Using NVIDIA model: {self.model}")

    def _resolve_model(self, preferred: str) -> str:
        """
        Verifies the preferred model is available via the NVIDIA API.
        Falls back through FALLBACK_MODELS on 404.
        Returns the first model that is confirmed accessible.
        """
        if not self.api_key:
            return preferred

        candidates = [preferred] + [m for m in FALLBACK_MODELS if m != preferred]
        
        for model in candidates:
            try:
                # Minimal test request to validate model availability
                test_data = json.dumps({
                    "model": model,
                    "messages": [{"role": "user", "content": "hi"}],
                    "max_tokens": 1
                }).encode("utf-8")
                req = urllib.request.Request(
                    self.base_url,
                    data=test_data,
                    headers={
                        "Authorization": f"Bearer {self.api_key}",
                        "Content-Type": "application/json"
                    }
                )
                urllib.request.urlopen(req, timeout=10)
                logger.info(f"✓ Model '{model}' is accessible.")
                return model
            except urllib.error.HTTPError as e:
                if e.code == 404:
                    logger.warning(f"Model '{model}' not found (404). Trying next fallback...")
                    continue
                elif e.code == 401:
                    logger.error("✗ NVIDIA API Key is invalid or unauthorized. Check your NVIDIA_API_KEY in .env")
                    # Return preferred; let generate() report the exact error on each call
                    return preferred
                else:
                    # Any other HTTP error — assume model is accessible, fail at generate() time
                    logger.info(f"Model '{model}' responded with {e.code} — likely accessible.")
                    return model
            except Exception as e:
                logger.warning(f"Could not validate model '{model}': {e}")
                continue
        
        logger.warning("No model could be validated; falling back to default.")
        return preferred

    def generate(self, prompt: str) -> str:
        """
        Sends the prompt to the NVIDIA API and returns the generated text.
        Raises a clean RuntimeError with a human-readable message on failure.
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
        except urllib.error.HTTPError as e:
            body = ""
            try:
                body = e.read().decode("utf-8")
            except Exception:
                pass
            if e.code == 401:
                raise RuntimeError(
                    "Invalid NVIDIA API key or model access denied. "
                    "Please check NVIDIA_API_KEY in your .env file. "
                    f"Details: {body}"
                )
            elif e.code == 404:
                raise RuntimeError(
                    f"NVIDIA model '{self.model}' is not available for your account. "
                    f"Details: {body}"
                )
            elif e.code == 429:
                raise RuntimeError("NVIDIA API rate limit exceeded. Please wait and retry.")
            else:
                raise RuntimeError(f"NVIDIA API error {e.code}: {body}")
        except urllib.error.URLError as e:
            raise RuntimeError(f"Network error reaching NVIDIA API: {e.reason}")
