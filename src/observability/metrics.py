"""
Metrics Collector

Maintains the system_metrics.json storage file and iteratively computes
running averages across the system lifecycle.
"""
import json
from pathlib import Path

from src.config import BASE_DIR
from src.observability.models import SystemMetrics, ExecutionTrace

METRICS_DIR = BASE_DIR / "storage" / "metrics"
METRICS_FILE = METRICS_DIR / "system_metrics.json"

class MetricsCollector:
    def __init__(self):
        METRICS_DIR.mkdir(parents=True, exist_ok=True)
        self.metrics = self._load_metrics()
        
    def _load_metrics(self) -> SystemMetrics:
        """Loads existing metrics or initializes a fresh state."""
        if METRICS_FILE.exists():
            try:
                with open(METRICS_FILE, "r", encoding="utf-8") as f:
                    data = json.load(f)
                return SystemMetrics(**data)
            except Exception:
                return SystemMetrics()
        return SystemMetrics()
        
    def _save_metrics(self):
        """Flushes the metrics state to disk."""
        with open(METRICS_FILE, "w", encoding="utf-8") as f:
            f.write(self.metrics.model_dump_json(indent=2))
            
    def update(self, trace: ExecutionTrace):
        """Atomically updates the running averages with a new trace."""
        m = self.metrics
        n = m.total_requests
        
        # Helper to compute a running incremental average O(1) space
        def update_avg(current_avg, new_val, count):
            return ((current_avg * count) + new_val) / (count + 1)
            
        avg_sim = sum(trace.similarity_scores) / len(trace.similarity_scores) if trace.similarity_scores else 0.0
        success = 1.0 if trace.final_status == "success" else 0.0
        retried = 1.0 if trace.retry_count > 0 else 0.0

        m.average_latency_ms = update_avg(m.average_latency_ms, trace.total_latency_ms, n)
        m.average_retrieval_time_ms = update_avg(m.average_retrieval_time_ms, trace.retrieval_time_ms, n)
        m.average_generation_time_ms = update_avg(m.average_generation_time_ms, trace.generation_time_ms, n)
        m.average_similarity = update_avg(m.average_similarity, avg_sim, n)
        m.verification_success_rate = update_avg(m.verification_success_rate, success, n)
        m.retry_rate = update_avg(m.retry_rate, retried, n)
        
        m.total_requests += 1
        
        self._save_metrics()
