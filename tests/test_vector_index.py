"""
Unit tests for the Vector Index pipeline.
"""
import pytest
import tempfile
import json
import numpy as np
from pathlib import Path

from src.retriever.vector_index import VectorIndex

@pytest.fixture
def dummy_data():
    """Generates dummy embeddings and metadata for testing."""
    expected_dim = 384
    num_vectors = 5
    
    embeddings = np.random.rand(num_vectors, expected_dim).astype(np.float32)
    metadata = [
        {"chunk_id": f"chunk_{i}", "section_title": f"Section {i}"} 
        for i in range(num_vectors)
    ]
    return embeddings, metadata

def test_normalize_vectors(dummy_data):
    """Tests that vectors are properly L2 normalized."""
    vi = VectorIndex()
    embeddings, _ = dummy_data
    
    normalized = vi._normalize_vectors(embeddings)
    norms = np.linalg.norm(normalized, axis=1)
    
    # Assert all norms are approximately 1.0
    assert np.allclose(norms, 1.0)

def test_build_and_save_load(dummy_data):
    """Tests building, saving, and reloading the FAISS index."""
    embeddings, metadata = dummy_data
    
    with tempfile.TemporaryDirectory() as temp_dir:
        temp_path = Path(temp_dir)
        
        emb_path = temp_path / "embeddings.npy"
        meta_path = temp_path / "embedding_metadata.json"
        
        faiss_path = temp_path / "faiss.index"
        faiss_meta_path = temp_path / "faiss_metadata.json"
        
        # Save dummy data
        np.save(emb_path, embeddings)
        with open(meta_path, "w") as f:
            json.dump(metadata, f)
            
        # Test build
        vi = VectorIndex()
        vi.build(emb_path, meta_path)
        
        assert vi.index is not None
        assert vi.index.ntotal == len(metadata)
        
        # Test save
        vi.save(faiss_path, faiss_meta_path)
        assert faiss_path.exists()
        assert faiss_meta_path.exists()
        
        # Test load
        vi_new = VectorIndex()
        vi_new.load(faiss_path, faiss_meta_path)
        
        assert vi_new.index.ntotal == len(metadata)
        assert len(vi_new.metadata) == len(metadata)

def test_validation_failures(dummy_data):
    """Tests validation triggers for dimension mismatch and count mismatch."""
    embeddings, metadata = dummy_data
    
    with tempfile.TemporaryDirectory() as temp_dir:
        temp_path = Path(temp_dir)
        emb_path = temp_path / "embeddings.npy"
        meta_path = temp_path / "embedding_metadata.json"
        
        # Count mismatch
        np.save(emb_path, embeddings)
        with open(meta_path, "w") as f:
            json.dump(metadata[:-1], f) # One missing
            
        vi = VectorIndex()
        with pytest.raises(ValueError, match="Mismatch"):
            vi.build(emb_path, meta_path)
            
        # Dimension mismatch
        bad_embeddings = np.random.rand(5, 300).astype(np.float32)
        np.save(emb_path, bad_embeddings)
        with open(meta_path, "w") as f:
            json.dump(metadata, f)
            
        with pytest.raises(ValueError, match="Invalid dimension"):
            vi.build(emb_path, meta_path)

def test_search(dummy_data):
    """Tests the vector search functionality."""
    embeddings, metadata = dummy_data
    
    with tempfile.TemporaryDirectory() as temp_dir:
        temp_path = Path(temp_dir)
        emb_path = temp_path / "embeddings.npy"
        meta_path = temp_path / "embedding_metadata.json"
        
        np.save(emb_path, embeddings)
        with open(meta_path, "w") as f:
            json.dump(metadata, f)
            
        vi = VectorIndex()
        vi.build(emb_path, meta_path)
        
        # Query using the exact first vector. 
        # Score should be 1.0 (or very close) and chunk_id should be 'chunk_0'
        query_vector = embeddings[0]
        results = vi.search(query_vector, top_k=2)
        
        assert len(results) == 2
        assert "similarity_score" in results[0]
        assert results[0]["chunk_id"] == "chunk_0"
        assert "metadata_reference" in results[0]
        
        # The best match score for identical vector should be ~1.0
        assert np.isclose(results[0]["similarity_score"], 1.0, atol=1e-5)
