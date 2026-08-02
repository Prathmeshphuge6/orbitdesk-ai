"""
Unit tests for the Retrieval Engine.
"""
import pytest

from src.retriever.retrieval_engine import RetrievalEngine

class MockVectorIndex:
    def search(self, query_embedding, top_k=3):
        # Return mock search results
        return [
            {"chunk_id": "c1", "similarity_score": 0.9, "metadata_reference": {"document_id": "KB-001", "section_title": "Setup"}},
            {"chunk_id": "c2", "similarity_score": 0.6, "metadata_reference": {"document_id": "KB-002", "section_title": "API"}},
            {"chunk_id": "c3", "similarity_score": 0.4, "metadata_reference": {"document_id": "KB-003", "section_title": "Legacy"}}
        ]

class MockEmbeddings:
    def embed_query(self, query):
        # Dummy vector shape matching bge-small-en-v1.5
        return [0.1] * 384

@pytest.fixture
def engine():
    """Initializes the RetrievalEngine with mocked dependencies."""
    index = MockVectorIndex()
    model = MockEmbeddings()
    chunks = [
        {"page_content": "This is chunk 1 text.", "metadata": {"chunk_id": "c1"}},
        {"page_content": "This is chunk 2 text.", "metadata": {"chunk_id": "c2"}},
        {"page_content": "This is chunk 3 text.", "metadata": {"chunk_id": "c3"}}
    ]
    return RetrievalEngine(index, model, chunks)

def test_analyze_query(engine):
    """Tests keyword extraction via stopword filtering."""
    keywords = engine.analyze_query("How do I fix the API connection?")
    
    # Assert stopwords 'how', 'do', 'i', 'the' are removed
    assert "how" not in keywords
    assert "the" not in keywords
    assert "api" in keywords
    assert "connection" in keywords

def test_rewrite_query(engine):
    """Tests abbreviation expansion using the static map."""
    query = "Where are my admin creds?"
    rewritten = engine.rewrite_query(query)
    
    # Admin -> administrator, creds -> credentials
    assert "administrator" in rewritten
    assert "credentials" in rewritten
    assert "admin" not in rewritten

def test_retrieve_filtering(engine):
    """Tests that results below the similarity threshold are dropped."""
    # Search returns scores 0.9, 0.6, 0.4.
    # Threshold 0.5 should filter out c3 (0.4)
    results = engine.retrieve("mock query", threshold=0.5)
    
    assert len(results) == 2
    assert results[0]["chunk_id"] == "c1"
    assert results[1]["chunk_id"] == "c2"

def test_build_context(engine):
    """Tests the string formatting of the context builder output."""
    results = [
        {"chunk_id": "c1", "similarity_score": 0.9500, "metadata_reference": {"document_id": "KB-001", "section_title": "Intro"}}
    ]
    context = engine.build_context(results)
    
    # Assert exact required structure mapping
    assert "Document: KB-001" in context
    assert "Section: Intro" in context
    assert "Chunk ID: c1" in context
    assert "Similarity: 0.9500" in context
    assert "Text: This is chunk 1 text." in context
