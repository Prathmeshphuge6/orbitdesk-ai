"""
FAISS Vector Index (Phase 4)

This module manages the FAISS index for semantic search.
It loads generated embeddings, normalizes them for cosine similarity, 
builds an IndexFlatIP, and provides a strict search interface returning
matched chunk IDs, scores, and metadata.
"""

import json
import faiss
import numpy as np
from pathlib import Path
from typing import List, Dict, Any

from src.logger import get_logger
from src.config import BASE_DIR

logger = get_logger(__name__)

STORAGE_DIR = BASE_DIR / "storage"

class VectorIndex:
    """
    Manages building, saving, loading, and searching a FAISS vector index.
    Defaults to 384 dimensions matching BAAI/bge-small-en-v1.5.
    """
    def __init__(self, expected_dim: int = 384):
        self.expected_dim = expected_dim
        self.index = None
        self.metadata = []
        
    def _normalize_vectors(self, vectors: np.ndarray) -> np.ndarray:
        """L2 normalizes a batch of vectors to enable Cosine Similarity in IndexFlatIP."""
        norms = np.linalg.norm(vectors, axis=1, keepdims=True)
        # Avoid division by zero for zero-vectors
        norms[norms == 0] = 1e-10
        return vectors / norms
        
    def build(self, embeddings_path: Path, metadata_path: Path) -> None:
        """
        Loads embeddings and metadata, validates constraints, normalizes vectors,
        and builds the FAISS IndexFlatIP.
        """
        if not embeddings_path.exists() or not metadata_path.exists():
            raise FileNotFoundError(f"Missing embeddings ({embeddings_path}) or metadata ({metadata_path}).")
            
        logger.info("Loading embeddings and metadata...")
        embeddings = np.load(embeddings_path)
        with open(metadata_path, "r", encoding="utf-8") as f:
            metadata = json.load(f)
            
        # 1. Validate count
        if embeddings.shape[0] != len(metadata):
            raise ValueError(f"Mismatch: {embeddings.shape[0]} vectors vs {len(metadata)} metadata entries.")
            
        # 2. Validate dimension
        if len(embeddings.shape) != 2 or embeddings.shape[1] != self.expected_dim:
            actual_dim = embeddings.shape[1] if len(embeddings.shape) > 1 else 'None'
            raise ValueError(f"Invalid dimension: expected {self.expected_dim}, got {actual_dim}")
            
        logger.info(f"Normalizing {embeddings.shape[0]} vectors for Cosine Similarity...")
        normalized_embeddings = self._normalize_vectors(embeddings.astype(np.float32))
        
        logger.info("Building FAISS IndexFlatIP...")
        self.index = faiss.IndexFlatIP(self.expected_dim)
        self.index.add(normalized_embeddings)
        self.metadata = metadata
        
        logger.info("FAISS Index built successfully.")
        
    def save(self, index_path: Path, metadata_path: Path) -> None:
        """Saves the FAISS index and the corresponding metadata array to disk."""
        if self.index is None:
            raise RuntimeError("Index has not been built or loaded.")
            
        logger.info(f"Saving FAISS index to {index_path}")
        faiss.write_index(self.index, str(index_path))
        
        logger.info(f"Saving FAISS metadata to {metadata_path}")
        with open(metadata_path, "w", encoding="utf-8") as f:
            json.dump(self.metadata, f, indent=2)
            
    def load(self, index_path: Path, metadata_path: Path) -> None:
        """Loads the FAISS index and metadata from disk, running strict validations."""
        if not index_path.exists() or not metadata_path.exists():
            raise FileNotFoundError("Index or metadata file not found.")
            
        logger.info("Loading FAISS index...")
        self.index = faiss.read_index(str(index_path))
        
        logger.info("Loading FAISS metadata...")
        with open(metadata_path, "r", encoding="utf-8") as f:
            self.metadata = json.load(f)
            
        # Validation on reload
        if self.index.ntotal != len(self.metadata):
            raise ValueError(f"Reload Mismatch: Index has {self.index.ntotal} vectors, metadata has {len(self.metadata)}.")
            
        if self.index.d != self.expected_dim:
            raise ValueError(f"Reload dimension mismatch: expected {self.expected_dim}, got {self.index.d}")
            
        logger.info(f"Successfully loaded index with {self.index.ntotal} vectors.")
        
    def search(self, query_embedding: np.ndarray, top_k: int = 3) -> List[Dict[str, Any]]:
        """
        Searches the index for the top_k most similar vectors.
        
        Args:
            query_embedding (np.ndarray): 1D array representing the query vector.
            top_k (int): Number of results to return.
            
        Returns:
            List[Dict]: Array of dicts containing chunk_id, similarity_score, and metadata_reference.
        """
        if self.index is None:
            raise RuntimeError("Index is not loaded.")
            
        # Ensure 2D shape for FAISS and float32 type
        query_vector = np.array(query_embedding, dtype=np.float32).reshape(1, -1)
        
        if query_vector.shape[1] != self.expected_dim:
            raise ValueError(f"Query dimension mismatch: expected {self.expected_dim}, got {query_vector.shape[1]}")
            
        # Normalize query vector for cosine similarity
        query_vector = self._normalize_vectors(query_vector)
        
        scores, indices = self.index.search(query_vector, top_k)
        
        results = []
        for score, idx in zip(scores[0], indices[0]):
            if idx == -1: 
                # FAISS returns -1 if there are fewer vectors in the index than top_k
                continue
                
            meta_ref = self.metadata[idx]
            results.append({
                "chunk_id": meta_ref.get("chunk_id", ""),
                "similarity_score": float(score),
                "metadata_reference": meta_ref
            })
            
        return results
