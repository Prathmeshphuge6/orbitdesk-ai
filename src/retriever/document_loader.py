"""
Document Loader Pipeline

This module is responsible for loading Markdown knowledge base files,
parsing their metadata (frontmatter), splitting them into chunks,
validating those chunks, and storing processing statistics.
"""

import os
import json
import uuid
import hashlib
from typing import List, Dict, Any, Tuple
from pathlib import Path
from langchain_core.documents import Document
from langchain_text_splitters import MarkdownHeaderTextSplitter

from src.logger import get_logger
from src.config import BASE_DIR

logger = get_logger(__name__)

STORAGE_DIR = BASE_DIR / "storage"

def parse_frontmatter(content: str) -> Tuple[Dict[str, Any], str]:
    """
    Extracts and parses simple YAML-like frontmatter from a markdown string.
    """
    if not content.startswith("---\n"):
        return {}, content
        
    parts = content.split("---\n", 2)
    if len(parts) < 3:
        return {}, content
        
    metadata: Dict[str, Any] = {}
    frontmatter_text = parts[1].strip()
    markdown_text = parts[2]
    
    for line in frontmatter_text.split('\n'):
        if ':' in line:
            key, val = line.split(':', 1)
            key = key.strip()
            val = val.strip()
            
            # Parse simple arrays like [a, b, c]
            if val.startswith('[') and val.endswith(']'):
                items = val[1:-1].split(',')
                metadata[key] = [item.strip() for item in items if item.strip()]
            else:
                metadata[key] = val
                
    return metadata, markdown_text


def validate_chunk(content: str, seen_hashes: set) -> Tuple[bool, str]:
    """
    Validates a chunk based on size and uniqueness.
    
    Args:
        content (str): The chunk's text content.
        seen_hashes (set): Set of MD5 hashes of previously seen chunk contents.
        
    Returns:
        Tuple[bool, str]: (is_valid, validation_reason)
    """
    char_count = len(content)
    if char_count == 0:
        return False, "empty"
        
    word_count = len(content.split())
    if word_count < 5:
        return False, "tiny"
        
    # Heuristic estimation for token count
    token_count = int(word_count * 1.3)
    if token_count > 1000:
        return False, "oversized"
        
    content_hash = hashlib.md5(content.encode('utf-8')).hexdigest()
    if content_hash in seen_hashes:
        return False, "duplicate"
        
    seen_hashes.add(content_hash)
    return True, "valid"


def load_and_split_documents(kb_dir: str | Path) -> List[Document]:
    """
    Reads markdown files from the specified directory, parses frontmatter,
    splits the content by markdown headers, validates chunks, and writes 
    processed chunks and statistics to the storage directory.
    
    Args:
        kb_dir: Path to the knowledge base directory.
        
    Returns:
        List[Document]: A list of validated LangChain Document objects 
                        with enriched metadata.
    """
    kb_path = Path(kb_dir)
    if not kb_path.exists() or not kb_path.is_dir():
        logger.error(f"Knowledge base directory not found: {kb_path}")
        return []
        
    headers_to_split_on = [
        ("#", "Header 1"),
        ("##", "Header 2"),
        ("###", "Header 3"),
    ]
    markdown_splitter = MarkdownHeaderTextSplitter(headers_to_split_on=headers_to_split_on)
    
    valid_chunks: List[Document] = []
    seen_hashes = set()
    
    stats = {
        "total_documents": 0,
        "total_chunks": 0,
        "average_chunk_size_chars": 0,
        "duplicate_count": 0,
        "validation_failures": {
            "empty": 0,
            "tiny": 0,
            "oversized": 0,
            "duplicate": 0
        }
    }
    
    total_chars = 0
    
    logger.info(f"Loading markdown files from {kb_path}")
    
    for file_path in kb_path.glob("*.md"):
        stats["total_documents"] += 1
        logger.info(f"Processing file: {file_path.name}")
        try:
            with open(file_path, "r", encoding="utf-8") as f:
                content = f.read()
                
            metadata, markdown_content = parse_frontmatter(content)
            
            # Inject standard metadata
            doc_id = metadata.get("document_id", file_path.stem)
            metadata["source_file"] = file_path.name
            metadata["document_id"] = doc_id
            
            # Split the markdown content
            splits = markdown_splitter.split_text(markdown_content)
            
            for split in splits:
                stats["total_chunks"] += 1
                page_content = split.page_content.strip()
                
                # Validate the chunk
                is_valid, reason = validate_chunk(page_content, seen_hashes)
                
                if not is_valid:
                    stats["validation_failures"][reason] += 1
                    if reason == "duplicate":
                        stats["duplicate_count"] += 1
                    logger.warning(f"Chunk discarded due to {reason}: {doc_id}")
                    continue
                
                # Enriched metadata calculations
                char_count = len(page_content)
                word_count = len(page_content.split())
                token_count = int(word_count * 1.3)
                
                total_chars += char_count
                
                # Generate a globally unique ID for this chunk
                chunk_id = str(uuid.uuid4())
                
                # Combine metadata
                split_metadata = split.metadata.copy()
                split_metadata.update(metadata)
                split_metadata.update({
                    "chunk_id": chunk_id,
                    "char_count": char_count,
                    "word_count": word_count,
                    "estimated_token_count": token_count
                })
                
                # Finalize the Document object
                split.page_content = page_content
                split.metadata = split_metadata
                valid_chunks.append(split)
                
        except Exception as e:
            logger.error(f"Error processing file {file_path.name}: {e}")
            
    # Calculate statistics averages
    if len(valid_chunks) > 0:
        stats["average_chunk_size_chars"] = round(total_chars / len(valid_chunks), 2)
        
    logger.info(f"Generated {len(valid_chunks)} valid chunks.")
    
    # Create storage directory and save outputs
    STORAGE_DIR.mkdir(parents=True, exist_ok=True)
    
    # Save processed chunks
    chunks_json = [
        {"page_content": c.page_content, "metadata": c.metadata} 
        for c in valid_chunks
    ]
    with open(STORAGE_DIR / "processed_chunks.json", "w", encoding="utf-8") as f:
        json.dump(chunks_json, f, indent=2)
        
    # Save statistics
    with open(STORAGE_DIR / "chunk_statistics.json", "w", encoding="utf-8") as f:
        json.dump(stats, f, indent=2)
        
    return valid_chunks
