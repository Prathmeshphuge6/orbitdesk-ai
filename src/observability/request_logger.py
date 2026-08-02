"""
Request Logger

Produces structured logs matching the specific lifecycle of the workflow.
"""
from src.logger import get_logger

logger = get_logger("RequestLogger")

class RequestLogger:
    @staticmethod
    def log_start(request_id: str):
        logger.info(f"[{request_id}] Request Started")
        
    @staticmethod
    def log_intent(request_id: str):
        logger.info(f"[{request_id}] Intent Finished")
        
    @staticmethod
    def log_retrieval(request_id: str):
        logger.info(f"[{request_id}] Retrieval Finished")
        
    @staticmethod
    def log_generation(request_id: str):
        logger.info(f"[{request_id}] Generation Finished")
        
    @staticmethod
    def log_verification(request_id: str):
        logger.info(f"[{request_id}] Verification Finished")
        
    @staticmethod
    def log_completion(request_id: str, status: str):
        logger.info(f"[{request_id}] Request Completed with status: {status}")
