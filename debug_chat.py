import os
import sys

# Add the project root to sys.path so we can import src
sys.path.insert(0, os.path.abspath('.'))

from src.services.ai_service import AIService
from src.graph.workflow import build_workflow
from src.graph.nodes import Nodes
from src.llm.nvidia import NVIDIABuildLLM
from src.retriever.vector_index import VectorIndex
from src.retriever.retrieval_engine import RetrievalEngine
import json

def main():
    llm = NVIDIABuildLLM()
    
    # Init retriever
    index = VectorIndex()
    # Need to load the index
    from src.config import BASE_DIR
    storage_dir = BASE_DIR / "storage"
    try:
        index.load(storage_dir / "faiss_index.bin", storage_dir / "faiss_metadata.json")
    except Exception as e:
        print(f"Error loading index: {e}")
        return
        
    with open(storage_dir / "processed_chunks.json", "r") as f:
        chunks = json.load(f)
        
    from langchain_huggingface import HuggingFaceEmbeddings
    embedding = HuggingFaceEmbeddings(model_name="BAAI/bge-small-en-v1.5")
    
    retriever = RetrievalEngine(index, embedding, chunks)
    
    nodes = Nodes(llm, retriever)
    app = build_workflow(nodes)
    
    service = AIService(app)
    
    print("Sending request to process_chat...")
    res = service.process_chat("What is OrbitDesk?")
    print(json.dumps(res, indent=2))

if __name__ == "__main__":
    main()
