"""
PDF Extractor (Knowledge Base Upload Pipeline)

Validates and extracts text from uploaded PDF files using pypdf.
Enforces page limits, size limits, and rejects encrypted/empty PDFs.
"""
import hashlib
import io
from pathlib import Path
from typing import List

from pypdf import PdfReader
from pypdf.errors import PdfReadError

from src.logger import get_logger

logger = get_logger(__name__)

MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB
MAX_PAGES = 300


class PDFValidationError(ValueError):
    """Raised when a PDF fails validation checks."""
    pass


def compute_sha256(content: bytes) -> str:
    """Computes the SHA-256 hash of raw file bytes."""
    return hashlib.sha256(content).hexdigest()


def validate_and_extract(content: bytes, filename: str) -> dict:
    """
    Validates a PDF and extracts its text content.

    Args:
        content: Raw bytes of the uploaded file.
        filename: Original filename for logging.

    Returns:
        dict with keys: sha256, page_count, pages (list of str per page)

    Raises:
        PDFValidationError: On any validation failure.
    """
    # 1. Size check
    if len(content) > MAX_FILE_SIZE_BYTES:
        raise PDFValidationError(
            f"File too large: {len(content) // (1024*1024):.1f} MB. Maximum is 10 MB."
        )

    # 2. PDF magic bytes check
    if not content.startswith(b"%PDF"):
        raise PDFValidationError("Invalid file type. Only PDF files are accepted.")

    sha256 = compute_sha256(content)

    # 3. Parse PDF
    try:
        reader = PdfReader(io.BytesIO(content))
    except PdfReadError as e:
        raise PDFValidationError(f"Corrupted or unreadable PDF: {e}")
    except Exception as e:
        raise PDFValidationError(f"Failed to parse PDF: {e}")

    # 4. Encryption check
    if reader.is_encrypted:
        raise PDFValidationError(
            "Encrypted PDFs are not supported. Please decrypt the file before uploading."
        )

    # 5. Page count check
    page_count = len(reader.pages)
    if page_count == 0:
        raise PDFValidationError("The PDF has no pages.")
    if page_count > MAX_PAGES:
        raise PDFValidationError(
            f"PDF has {page_count} pages. Maximum allowed is {MAX_PAGES} pages."
        )

    # 6. Extract text page by page
    pages: List[str] = []
    total_chars = 0
    for i, page in enumerate(reader.pages):
        try:
            text = page.extract_text() or ""
            text = text.strip()
            pages.append(text)
            total_chars += len(text)
        except Exception as e:
            logger.warning(f"Could not extract text from page {i+1} of '{filename}': {e}")
            pages.append("")

    # 7. Empty content check
    if total_chars < 50:
        raise PDFValidationError(
            "The PDF appears to be empty or contains only images. "
            "Text extraction yielded no readable content."
        )

    logger.info(
        f"Validated '{filename}': {page_count} pages, {total_chars} chars, sha256={sha256[:8]}..."
    )

    return {
        "sha256": sha256,
        "page_count": page_count,
        "pages": pages,
    }
