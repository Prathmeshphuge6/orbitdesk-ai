"""
Unit tests for the Phase 3 embedding generator pipeline.
"""
import pytest
import numpy as np
from src.retriever.embedding_generator import validate_and_filter_embeddings

def test_validate_and_filter_embeddings():
    """Tests that the vector validator traps NaN, Inf, wrong dimensions, and exact duplicate vectors."""
    expected_dim = 384
    
    # Mock chunks with varying header levels to test section_title mapping
    chunks = [
        {"metadata": {"chunk_id": "1", "Header 1": "Intro"}},             # Valid
        {"metadata": {"chunk_id": "2", "Header 1": "Intro"}},             # Duplicate Vector
        {"metadata": {"chunk_id": "3", "Header 2": "Body"}},              # NaN Vector
        {"metadata": {"chunk_id": "4", "Header 1": "End"}},               # Wrong Dim
        {"metadata": {"chunk_id": "5", "Header 3": "Deep Sub"}}           # Inf Vector
    ]
    
    # 1: Valid vector
    v1 = np.ones(expected_dim, dtype=np.float32)
    # 2: Duplicate vector (identical to v1)
    v2 = np.ones(expected_dim, dtype=np.float32)
    # 3: NaN vector
    v3 = np.ones(expected_dim, dtype=np.float32)
    v3[0] = np.nan
    # 4: Wrong Dim vector (300 instead of 384)
    v4 = np.ones(300, dtype=np.float32)
    # 5: Inf vector
    v5 = np.ones(expected_dim, dtype=np.float32)
    v5[0] = np.inf
    
    raw_embeddings = [v1, v2, v3, v4, v5]
    
    valid_embs, valid_meta, stats = validate_and_filter_embeddings(raw_embeddings, chunks, expected_dim)
    
    # Assertions
    # Only 1 vector should survive (v1)
    assert len(valid_embs) == 1
    assert valid_embs.shape == (1, 384)
    
    # Check metadata correctness
    assert len(valid_meta) == 1
    assert valid_meta[0]["chunk_id"] == "1"
    assert valid_meta[0]["section_title"] == "Intro"
    assert valid_meta[0]["vector_index"] == 0
    assert valid_meta[0]["embedding_dimension"] == expected_dim
    
    # Check rejection stats
    assert stats["nan"] == 1
    assert stats["inf"] == 1
    assert stats["wrong_dimension"] == 1
    assert stats["duplicate_vectors"] == 1
    assert stats["total_rejected"] == 4
