import os
import sys
from pathlib import Path

# Add the project root to the Python path
sys.path.append(str(Path(__file__).parent.parent))

from src.config import BASE_DIR
from src.retriever.document_loader import load_and_split_documents
from src.retriever.embedding_generator import run_embedding_pipeline
from src.retriever.vector_index import VectorIndex

def main():
    print("Starting Knowledge Base Ingestion...")
    
    # 1. Load and Split Documents
    kb_dir = BASE_DIR / "docs"
    print(f"Loading documents from {kb_dir}...")
    load_and_split_documents(kb_dir)
    
    # 2. Generate Embeddings
    print("Generating Embeddings...")
    run_embedding_pipeline()
    
    # 3. Build Vector Index
    print("Building FAISS Vector Index...")
    embeddings_path = BASE_DIR / "storage" / "embeddings.npy"
    metadata_path = BASE_DIR / "storage" / "embedding_metadata.json"
    
    vector_index = VectorIndex()
    vector_index.build(embeddings_path, metadata_path)
    
    # 4. Save Vector Index
    print("Saving FAISS Vector Index...")
    index_out = BASE_DIR / "storage" / "faiss_index.bin"
    metadata_out = BASE_DIR / "storage" / "faiss_metadata.json"
    vector_index.save(index_out, metadata_out)
    
    print("✓ Knowledge Base ingestion complete!")

if __name__ == "__main__":
    main()
