import type { Citation } from "./chat";

export interface KnowledgeChunk extends Citation {
  characterCount: number;
  similarityScore?: number;
  tags?: string[];
  sectionTitle?: string;
}

export interface KnowledgeState {
  expandedChunkId: string | null;
}

// --- Uploaded Documents ---

export interface UploadedDocument {
  document_id: string;
  filename: string;
  sha256: string;
  uploaded_at: string;
  file_size: number;
  page_count: number;
  chunk_count: number;
  embedding_model: string;
  status: "indexed" | "processing" | "deleted" | "error";
}

export type UploadPhase =
  | "idle"
  | "uploading"
  | "extracting"
  | "chunking"
  | "embedding"
  | "updating_index"
  | "completed"
  | "error";

export interface UploadState {
  phase: UploadPhase;
  progress: number;          // 0-100
  filename: string;
  errorMessage: string;
  documents: UploadedDocument[];
}
