"""
Upload Service (Knowledge Base Upload Pipeline)

Orchestrates the complete PDF ingestion pipeline:
  validate → extract → chunk → embed → hot-update FAISS index → persist

Reuses existing chunking and embedding infrastructure.
Does NOT duplicate any existing business logic.
"""
import json
import uuid
import shutil
import tempfile
import numpy as np
from datetime import datetime, timezone
from pathlib import Path
from typing import List, Dict, Any, Optional

import faiss

from src.config import BASE_DIR, config
from src.logger import get_logger
from src.retriever.pdf_extractor import validate_and_extract, PDFValidationError
from src.retriever.retrieval_engine import RetrievalEngine

logger = get_logger(__name__)

STORAGE_DIR = BASE_DIR / "storage"
DOCUMENTS_METADATA_PATH = STORAGE_DIR / "uploaded_documents.json"
FAISS_INDEX_PATH = STORAGE_DIR / "faiss_index.bin"
FAISS_METADATA_PATH = STORAGE_DIR / "faiss_metadata.json"
PROCESSED_CHUNKS_PATH = STORAGE_DIR / "processed_chunks.json"

# Max chars per chunk (approx 300-500 tokens)
CHUNK_SIZE = 1500
CHUNK_OVERLAP = 150


class DuplicateDocumentError(Exception):
    """Raised when a document with the same SHA-256 already exists."""
    pass


class UploadService:
    """Manages the full PDF upload and indexing pipeline."""

    def __init__(self, retrieval_engine: RetrievalEngine):
        self.retrieval_engine = retrieval_engine
        STORAGE_DIR.mkdir(parents=True, exist_ok=True)

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    def load_documents(self) -> List[Dict[str, Any]]:
        """Returns the list of all uploaded document metadata records."""
        if not DOCUMENTS_METADATA_PATH.exists():
            return []
        with open(DOCUMENTS_METADATA_PATH, "r", encoding="utf-8") as f:
            return json.load(f)

    def get_stats(self) -> Dict[str, Any]:
        """Returns aggregate statistics across all indexed documents."""
        docs = self.load_documents()
        total_pages = sum(d.get("page_count", 0) for d in docs)
        total_chunks = sum(d.get("chunk_count", 0) for d in docs)

        index_size_bytes = FAISS_INDEX_PATH.stat().st_size if FAISS_INDEX_PATH.exists() else 0
        if index_size_bytes > 1024 * 1024:
            index_size = f"{index_size_bytes / (1024*1024):.1f} MB"
        else:
            index_size = f"{index_size_bytes / 1024:.1f} KB"

        last_updated = ""
        if docs:
            last_updated = max(d.get("uploaded_at", "") for d in docs)

        return {
            "documents": len(docs),
            "pages": total_pages,
            "chunks": total_chunks,
            "embeddings": total_chunks,
            "index_size": index_size,
            "last_updated": last_updated,
        }

    def ingest_pdf(self, content: bytes, filename: str) -> Dict[str, Any]:
        """
        Full ingestion pipeline for a single PDF.

        Steps:
          1. Validate PDF
          2. Duplicate detection via SHA-256
          3. Extract text per page
          4. Chunk text
          5. Embed chunks
          6. Hot-append to live FAISS index
          7. Persist all changes atomically

        Returns document metadata dict.
        Raises PDFValidationError or DuplicateDocumentError on failure.
        """
        # 1. Validate & extract
        logger.info(f"Starting ingestion for '{filename}'")
        extracted = validate_and_extract(content, filename)
        sha256 = extracted["sha256"]
        page_count = extracted["page_count"]
        pages = extracted["pages"]

        # 2. Duplicate detection
        existing_docs = self.load_documents()
        for doc in existing_docs:
            if doc.get("sha256") == sha256:
                raise DuplicateDocumentError(
                    f"Document already indexed (existing: '{doc['filename']}')."
                )

        document_id = f"doc_{uuid.uuid4().hex[:12]}"

        # 3. Chunk
        logger.info(f"Chunking document '{filename}'...")
        raw_chunks = self._chunk_pages(pages, document_id, filename)
        logger.info(f"Generated {len(raw_chunks)} raw chunks")

        if not raw_chunks:
            raise PDFValidationError("No usable text chunks could be extracted from the PDF.")

        # 4. Embed
        logger.info(f"Generating embeddings for {len(raw_chunks)} chunks...")
        texts = [c["page_content"] for c in raw_chunks]
        vectors = self.retrieval_engine.embedding_model.embed_documents(texts)
        vectors_np = np.array(vectors, dtype=np.float32)

        # Normalize for cosine similarity (matches existing index strategy)
        norms = np.linalg.norm(vectors_np, axis=1, keepdims=True)
        norms[norms == 0] = 1e-10
        vectors_np = vectors_np / norms

        # 5. Hot-append to live FAISS index
        logger.info(f"Appending {len(raw_chunks)} vectors to live FAISS index...")
        current_index_size = self.retrieval_engine.vector_index.index.ntotal
        self.retrieval_engine.vector_index.index.add(vectors_np)

        # Build new metadata entries for these vectors
        new_metadata_entries = []
        for i, chunk in enumerate(raw_chunks):
            meta = chunk.get("metadata", {})
            entry = {
                "chunk_id": meta.get("chunk_id", ""),
                "document_id": document_id,
                "source_file": filename,
                "section_title": meta.get("section_title", "Uploaded PDF"),
                "vector_index": current_index_size + i,
                "embedding_dimension": 384,
                "char_count": meta.get("char_count", 0),
                "word_count": meta.get("word_count", 0),
                "estimated_token_count": meta.get("estimated_token_count", 0),
                "page_number": meta.get("page_number", 0),
            }
            new_metadata_entries.append(entry)

        # 6. Atomic persistence
        self._persist_safely(raw_chunks, new_metadata_entries, document_id)

        # Also update the in-memory lookup table of the retrieval engine
        for chunk in raw_chunks:
            cid = chunk.get("metadata", {}).get("chunk_id")
            if cid:
                self.retrieval_engine.text_lookup[cid] = chunk.get("page_content", "")

        # 7. Record document metadata
        doc_metadata = {
            "document_id": document_id,
            "filename": filename,
            "sha256": sha256,
            "uploaded_at": datetime.now(timezone.utc).isoformat(),
            "file_size": len(content),
            "page_count": page_count,
            "chunk_count": len(raw_chunks),
            "embedding_model": config.embedding_model_name,
            "status": "indexed",
        }

        existing_docs.append(doc_metadata)
        with open(DOCUMENTS_METADATA_PATH, "w", encoding="utf-8") as f:
            json.dump(existing_docs, f, indent=2)

        logger.info(f"✓ Successfully indexed '{filename}' as {document_id}")
        return doc_metadata

    def delete_document(self, document_id: str) -> bool:
        """
        Removes document metadata and chunks from storage.
        Note: FAISS vectors cannot be deleted from IndexFlatIP without rebuilding.
        Marks the document as 'deleted' in metadata instead.
        """
        docs = self.load_documents()
        found = False
        updated_docs = []
        for doc in docs:
            if doc["document_id"] == document_id:
                found = True
                doc["status"] = "deleted"
            updated_docs.append(doc)

        if not found:
            return False

        with open(DOCUMENTS_METADATA_PATH, "w", encoding="utf-8") as f:
            json.dump(updated_docs, f, indent=2)

        # Remove chunks from processed_chunks.json
        if PROCESSED_CHUNKS_PATH.exists():
            with open(PROCESSED_CHUNKS_PATH, "r", encoding="utf-8") as f:
                all_chunks = json.load(f)
            filtered = [c for c in all_chunks if c.get("metadata", {}).get("document_id") != document_id]
            with open(PROCESSED_CHUNKS_PATH, "w", encoding="utf-8") as f:
                json.dump(filtered, f, indent=2)

        logger.info(f"Marked document {document_id} as deleted")
        return True

    # ------------------------------------------------------------------
    # Private helpers
    # ------------------------------------------------------------------

    def _chunk_pages(self, pages: List[str], document_id: str, filename: str) -> List[Dict]:
        """
        Splits extracted page text into overlapping chunks.
        Returns list of chunk dicts compatible with processed_chunks.json format.
        """
        chunks = []
        full_text = "\n\n".join(
            f"[Page {i+1}]\n{page}" for i, page in enumerate(pages) if page.strip()
        )

        if not full_text.strip():
            return []

        # Simple sliding window chunking with overlap
        start = 0
        chunk_index = 0
        while start < len(full_text):
            end = start + CHUNK_SIZE
            chunk_text = full_text[start:end].strip()

            if len(chunk_text.split()) < 5:
                start += CHUNK_SIZE - CHUNK_OVERLAP
                continue

            chunk_id = f"{document_id}_chunk_{chunk_index:04d}"
            char_count = len(chunk_text)
            word_count = len(chunk_text.split())

            # Find approximate page number from [Page N] marker
            page_num = self._detect_page_number(chunk_text)

            chunks.append({
                "page_content": chunk_text,
                "metadata": {
                    "chunk_id": chunk_id,
                    "document_id": document_id,
                    "source_file": filename,
                    "section_title": f"Page {page_num}",
                    "page_number": page_num,
                    "char_count": char_count,
                    "word_count": word_count,
                    "estimated_token_count": int(word_count * 1.3),
                }
            })

            chunk_index += 1
            start += CHUNK_SIZE - CHUNK_OVERLAP

        return chunks

    def _detect_page_number(self, text: str) -> int:
        """Detects page number from [Page N] marker in chunk text."""
        import re
        matches = re.findall(r'\[Page (\d+)\]', text)
        if matches:
            return int(matches[0])
        return 1

    def _persist_safely(
        self,
        new_chunks: List[Dict],
        new_metadata_entries: List[Dict],
        document_id: str
    ) -> None:
        """
        Atomically persists FAISS index, FAISS metadata, and processed chunks.
        Uses temp files + rename to avoid corrupting existing data on failure.
        """
        # --- FAISS index (write to tmp, then rename) ---
        tmp_index = STORAGE_DIR / f"faiss_index_{document_id}.tmp"
        try:
            faiss.write_index(self.retrieval_engine.vector_index.index, str(tmp_index))
            tmp_index.replace(FAISS_INDEX_PATH)
        except Exception as e:
            if tmp_index.exists():
                tmp_index.unlink()
            raise RuntimeError(f"Failed to persist FAISS index: {e}")

        # --- FAISS metadata (append) ---
        existing_meta = []
        if FAISS_METADATA_PATH.exists():
            with open(FAISS_METADATA_PATH, "r", encoding="utf-8") as f:
                existing_meta = json.load(f)
        existing_meta.extend(new_metadata_entries)
        self.retrieval_engine.vector_index.metadata = existing_meta

        tmp_meta = STORAGE_DIR / f"faiss_metadata_{document_id}.tmp"
        try:
            with open(tmp_meta, "w", encoding="utf-8") as f:
                json.dump(existing_meta, f, indent=2)
            tmp_meta.replace(FAISS_METADATA_PATH)
        except Exception as e:
            if tmp_meta.exists():
                tmp_meta.unlink()
            raise RuntimeError(f"Failed to persist FAISS metadata: {e}")

        # --- processed_chunks.json (append) ---
        existing_chunks = []
        if PROCESSED_CHUNKS_PATH.exists():
            with open(PROCESSED_CHUNKS_PATH, "r", encoding="utf-8") as f:
                existing_chunks = json.load(f)
        existing_chunks.extend(new_chunks)

        tmp_chunks = STORAGE_DIR / f"chunks_{document_id}.tmp"
        try:
            with open(tmp_chunks, "w", encoding="utf-8") as f:
                json.dump(existing_chunks, f, indent=2)
            tmp_chunks.replace(PROCESSED_CHUNKS_PATH)
        except Exception as e:
            if tmp_chunks.exists():
                tmp_chunks.unlink()
            raise RuntimeError(f"Failed to persist chunks: {e}")
