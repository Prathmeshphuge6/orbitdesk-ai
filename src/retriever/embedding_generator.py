"""
Embedding Generator Pipeline (Phase 3)

Uses BAAI/bge-small-en-v1.5 to batch embed processed chunks, validates 
the output vectors (rejecting NaN, Inf, wrong dimensions, and duplicate vectors),
and saves the clean embeddings alongside rich metadata and statistics.
"""

import json
import time
import numpy as np
from pathlib import Path
from typing import List, Dict, Any, Tuple
from langchain_huggingface import HuggingFaceEmbeddings

from src.logger import get_logger
from src.config import BASE_DIR, config

logger = get_logger(__name__)

STORAGE_DIR = BASE_DIR / "storage"


def load_processed_chunks() -> List[Dict[str, Any]]:
    """Loads chunks from storage/processed_chunks.json."""
    chunks_path = STORAGE_DIR / "processed_chunks.json"
    if not chunks_path.exists():
        logger.error(f"File not found: {chunks_path}")
        return []
        
    with open(chunks_path, "r", encoding="utf-8") as f:
        return json.load(f)


def initialize_embedding_model() -> HuggingFaceEmbeddings:
    """Initializes the configured HuggingFace embedding model."""
    model_name = config.embedding_model_name
    logger.info(f"Initializing embedding model: {model_name}")
    return HuggingFaceEmbeddings(
        model_name=model_name,
        model_kwargs={'device': 'cpu'},
        encode_kwargs={'normalize_embeddings': True}
    )


def batch_embed_chunks(
    chunks: List[Dict[str, Any]], 
    model: HuggingFaceEmbeddings,
    batch_size: int = config.embedding_batch_size
) -> Tuple[List[np.ndarray], float]:
    """
    Embeds chunks in configurable batches with a textual progress bar.
    """
    texts = [chunk["page_content"] for chunk in chunks]
    embeddings = []
    total = len(texts)
    
    start_time = time.time()
    
    for i in range(0, total, batch_size):
        batch = texts[i:i+batch_size]
        
        # Text-based progress bar and logging
        progress = int(50 * (i / total)) if total > 0 else 50
        bar = "[" + "=" * progress + " " * (50 - progress) + f"] {i}/{total}"
        logger.info(f"Embedding batch {i//batch_size + 1}... {bar}")
        
        batch_embeddings = model.embed_documents(batch)
        embeddings.extend([np.array(v, dtype=np.float32) for v in batch_embeddings])
        
    # Final completion log
    logger.info(f"Embedding complete. [{'='*50}] {total}/{total}")
        
    end_time = time.time()
    return embeddings, end_time - start_time


def validate_and_filter_embeddings(
    raw_embeddings: List[np.ndarray], 
    chunks: List[Dict[str, Any]], 
    expected_dim: int = 384
) -> Tuple[np.ndarray, List[Dict[str, Any]], Dict[str, int]]:
    """
    Validates embeddings against strict rules, rejecting invalid or duplicate vectors,
    and maps the specific required metadata.
    """
    valid_vectors = []
    valid_metadata = []
    seen_vector_hashes = set()
    
    stats = {
        "nan": 0,
        "inf": 0,
        "wrong_dimension": 0,
        "duplicate_vectors": 0,
        "total_rejected": 0
    }
    
    for idx, (vec, chunk) in enumerate(zip(raw_embeddings, chunks)):
        # 1. NaN check
        if np.isnan(vec).any():
            stats["nan"] += 1
            stats["total_rejected"] += 1
            continue
            
        # 2. Inf check
        if np.isinf(vec).any():
            stats["inf"] += 1
            stats["total_rejected"] += 1
            continue
            
        # 3. Dimension check
        if vec.shape[0] != expected_dim:
            stats["wrong_dimension"] += 1
            stats["total_rejected"] += 1
            continue
            
        # 4. Duplicate check via exact byte matching
        vec_bytes = vec.tobytes()
        if vec_bytes in seen_vector_hashes:
            stats["duplicate_vectors"] += 1
            stats["total_rejected"] += 1
            continue
            
        seen_vector_hashes.add(vec_bytes)
        valid_vectors.append(vec)
        
        # Extract and map required metadata
        meta = chunk.get("metadata", {})
        
        # Resolve section title to the lowest level available
        section_title = meta.get("Header 3", meta.get("Header 2", meta.get("Header 1", "Unknown Section")))
        
        formatted_metadata = {
            "chunk_id": meta.get("chunk_id", ""),
            "document_id": meta.get("document_id", ""),
            "source_file": meta.get("source_file", ""),
            "section_title": section_title,
            "vector_index": len(valid_vectors) - 1,
            "embedding_dimension": expected_dim,
            "char_count": meta.get("char_count", 0),
            "word_count": meta.get("word_count", 0),
            "estimated_token_count": meta.get("estimated_token_count", 0)
        }
        valid_metadata.append(formatted_metadata)
        
    return np.array(valid_vectors, dtype=np.float32), valid_metadata, stats


def run_embedding_pipeline():
    """Executes the Phase 3 pipeline sequence."""
    logger.info("Starting Phase 3 embedding generation pipeline...")
    
    # 1. Read processed chunks
    chunks = load_processed_chunks()
    if not chunks:
        logger.warning("No chunks to process. Exiting.")
        return
        
    model = initialize_embedding_model()
    
    # 2. Batch embed every chunk
    raw_embeddings, gen_time = batch_embed_chunks(chunks, model)
    
    # 3. Validate and filter embeddings
    expected_dim = 384 # BAAI/bge-small-en-v1.5 dimension
    valid_embeddings, valid_metadata, rejection_stats = validate_and_filter_embeddings(
        raw_embeddings, chunks, expected_dim
    )
    
    total_valid = len(valid_embeddings)
    avg_time = gen_time / len(chunks) if len(chunks) > 0 else 0
    
    # 4 & 5. Save Arrays and Metadata
    STORAGE_DIR.mkdir(parents=True, exist_ok=True)
    embeddings_path = STORAGE_DIR / "embeddings.npy"
    metadata_path = STORAGE_DIR / "embedding_metadata.json"
    
    np.save(embeddings_path, valid_embeddings)
    
    with open(metadata_path, "w", encoding="utf-8") as f:
        json.dump(valid_metadata, f, indent=2)
        
    # 6. Generate Statistics
    stats = {
        "total_embeddings": total_valid,
        "embedding_dimension": expected_dim,
        "duplicates_rejected": rejection_stats["duplicate_vectors"],
        "total_rejected": rejection_stats["total_rejected"],
        "generation_time_seconds": round(gen_time, 2),
        "average_embedding_time_seconds": round(avg_time, 4),
        "rejection_details": rejection_stats
    }
    
    stats_path = STORAGE_DIR / "embedding_statistics.json"
    with open(stats_path, "w", encoding="utf-8") as f:
        json.dump(stats, f, indent=2)
        
    logger.info(f"Pipeline complete. Saved {total_valid} valid embeddings.")
