"""
Retrieval Engine Pipeline (Phase 5)

Orchestrates the semantic retrieval process without using LLMs.
Handles query analysis, abbreviation rewriting, embedding generation,
threshold-based filtering, and context building.
"""
import re
from typing import List, Dict, Any

from langchain_huggingface import HuggingFaceEmbeddings

from src.retriever.vector_index import VectorIndex
from src.logger import get_logger

logger = get_logger(__name__)

# Basic stop words for keyword extraction (avoids external NLP libraries)
STOP_WORDS = {
    "a", "an", "the", "and", "or", "but", "if", "because", "as", "what", 
    "when", "where", "how", "why", "who", "which", "is", "are", "was", 
    "were", "be", "been", "being", "have", "has", "had", "do", "does", 
    "did", "will", "would", "shall", "should", "can", "could", "may", 
    "might", "must", "to", "of", "in", "for", "on", "with", "about", 
    "against", "between", "into", "through", "during", "before", "after", 
    "above", "below", "from", "up", "down", "in", "out", "on", "off", 
    "over", "under", "again", "further", "then", "once", "here", "there", 
    "all", "any", "both", "each", "few", "more", "most", "other", "some", 
    "such", "no", "nor", "not", "only", "own", "same", "so", "than", 
    "too", "very", "s", "t", "can", "will", "just", "don", "should", "now"
}

# Static dictionary for abbreviation expansion and normalization
ABBREVIATION_MAP = {
    "kb": "knowledge base",
    "db": "database",
    "ui": "user interface",
    "api": "application programming interface",
    "tz": "timezone",
    "admin": "administrator",
    "perms": "permissions",
    "cred": "credential",
    "creds": "credentials"
}

class RetrievalEngine:
    """Orchestrates query processing, embedding search, and context assembly."""
    
    def __init__(self, 
                 vector_index: VectorIndex, 
                 embedding_model: HuggingFaceEmbeddings, 
                 processed_chunks: List[Dict[str, Any]]):
        self.vector_index = vector_index
        self.embedding_model = embedding_model
        
        # Create an O(1) lookup table for chunk texts based on chunk_id
        self.text_lookup = {}
        for c in processed_chunks:
            cid = c.get("metadata", {}).get("chunk_id")
            if cid:
                self.text_lookup[cid] = c.get("page_content", "")
                
    def analyze_query(self, query: str) -> List[str]:
        """
        Extracts important keywords by stripping punctuation and filtering 
        out common stop words.
        """
        clean_query = re.sub(r'[^\w\s]', ' ', query.lower())
        words = clean_query.split()
        keywords = [word for word in words if word not in STOP_WORDS and len(word) > 1]
        logger.info(f"Extracted keywords: {keywords}")
        return keywords
        
    def rewrite_query(self, query: str) -> str:
        """
        Normalizes terminology and expands abbreviations using a static map,
        preventing the need for an LLM rewrite step.
        """
        words = query.split()
        rewritten = []
        for word in words:
            clean_word = re.sub(r'[^\w\s]', '', word.lower())
            if clean_word in ABBREVIATION_MAP:
                # Replace but attempt to retain trailing punctuation (like '?')
                suffix = word[len(clean_word):] if word.lower().startswith(clean_word) else ""
                rewritten.append(ABBREVIATION_MAP[clean_word] + suffix)
            else:
                rewritten.append(word)
                
        new_query = " ".join(rewritten)
        if new_query != query:
            logger.info(f"Rewrote query: '{query}' -> '{new_query}'")
        return new_query

    def retrieve(self, query: str, top_k: int = 3, threshold: float = 0.5) -> List[Dict[str, Any]]:
        """
        Executes query analysis, rewriting, embedding generation, 
        vector search, and threshold filtering.
        """
        logger.info(f"Starting retrieval for query: '{query}'")
        
        # 1 & 2. Analyze (Keywords) and 3. Rewrite
        self.analyze_query(query)
        rewritten_query = self.rewrite_query(query)
        
        # 4. Generate Query Embedding
        logger.info("Generating query embedding...")
        query_vector = self.embedding_model.embed_query(rewritten_query)
        
        # 5. Similarity Search
        logger.info("Searching vector index...")
        results = self.vector_index.search(query_vector, top_k=top_k)
        
        # 6. Similarity Threshold Filtering
        filtered_results = []
        for res in results:
            if res["similarity_score"] >= threshold:
                filtered_results.append(res)
            else:
                logger.debug(f"Dropped chunk {res['chunk_id']} due to low score: {res['similarity_score']:.4f}")
                
        logger.info(f"Retrieved {len(filtered_results)} results above threshold {threshold}")
        return filtered_results
        
    def build_context(self, results: List[Dict[str, Any]]) -> str:
        """
        Formats the filtered results into the exact requested structure.
        """
        if not results:
            return "No relevant context found."
            
        context_parts = []
        for res in results:
            meta = res["metadata_reference"]
            cid = res["chunk_id"]
            text = self.text_lookup.get(cid, "[TEXT NOT FOUND]")
            
            part = (
                f"Document: {meta.get('document_id', 'Unknown')}\n"
                f"Section: {meta.get('section_title', 'Unknown')}\n"
                f"Chunk ID: {cid}\n"
                f"Similarity: {res['similarity_score']:.4f}\n"
                f"Text: {text}"
            )
            context_parts.append(part)
            
        return "\n\n---\n\n".join(context_parts)
