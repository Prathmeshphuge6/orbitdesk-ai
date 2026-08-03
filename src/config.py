"""
Configuration settings for the OrbitDesk Support Agent.

This module loads environment variables and provides centralized access
to configuration paths, model names, and application settings.
"""

import os
from pathlib import Path
from pydantic import BaseModel
from dotenv import load_dotenv

# Load environment variables from .env file if it exists
load_dotenv()

# Base directories
BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
KNOWLEDGE_BASE_DIR = DATA_DIR / "knowledge_base"

# Specific file paths
RESOLVED_CASES_PATH = DATA_DIR / "resolved_cases.json"
OUTPUT_SCHEMA_PATH = DATA_DIR / "output_schema.json"
SAMPLE_QUESTIONS_PATH = DATA_DIR / "sample_questions.json"

class AppConfig(BaseModel):
    """Application configuration container."""
    
    # Model configuration
    embedding_model_name: str = os.getenv("EMBEDDING_MODEL_NAME", "BAAI/bge-small-en-v1.5")
    embedding_batch_size: int = int(os.getenv("EMBEDDING_BATCH_SIZE", "32"))
    llm_model_path: str = os.getenv("LLM_MODEL_PATH", "./models/llama-3-8b-instruct.gguf")
    
    # API configuration
    nvidia_api_key: str = os.getenv("NVIDIA_API_KEY", "")
    nvidia_model: str = os.getenv("NVIDIA_MODEL", "google/gemma-4-31b-it")
    
    # Retrieval configuration
    top_k_documents: int = int(os.getenv("TOP_K_DOCUMENTS", "3"))
    top_k_cases: int = int(os.getenv("TOP_K_CASES", "2"))
    
    # Workflow configuration
    max_retries: int = int(os.getenv("MAX_RETRIES", "2"))

# Global configuration instance
config = AppConfig()
