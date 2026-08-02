"""
Trace Logger

Handles the filesystem persistence of individual ExecutionTrace models.
"""
from src.config import BASE_DIR
from src.observability.models import ExecutionTrace

TRACES_DIR = BASE_DIR / "storage" / "traces"

class TraceLogger:
    def __init__(self):
        TRACES_DIR.mkdir(parents=True, exist_ok=True)
        
    def save_trace(self, trace: ExecutionTrace):
        """Dumps the Pydantic trace model directly to a JSON file."""
        file_path = TRACES_DIR / f"request_{trace.request_id}.json"
        with open(file_path, "w", encoding="utf-8") as f:
            f.write(trace.model_dump_json(indent=2))
