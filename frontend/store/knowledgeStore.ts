import { create } from "zustand";
import type { KnowledgeState, UploadedDocument, UploadPhase } from "../types/knowledge";
import { API_BASE_URL } from "../lib/env";

interface KnowledgeStore extends KnowledgeState {
  // Existing chunk expansion
  setExpandedChunkId: (id: string | null) => void;
  toggleExpandedChunk: (id: string) => void;

  // Upload state
  uploadPhase: UploadPhase;
  uploadProgress: number;
  uploadFilename: string;
  uploadError: string;
  documents: UploadedDocument[];

  // Actions
  uploadDocument: (file: File) => Promise<void>;
  fetchDocuments: () => Promise<void>;
  deleteDocument: (documentId: string) => Promise<void>;
  resetUpload: () => void;
}

const PHASE_LABELS: Record<UploadPhase, string> = {
  idle: "",
  uploading: "Uploading...",
  extracting: "Extracting text...",
  chunking: "Chunking document...",
  embedding: "Generating embeddings...",
  updating_index: "Updating FAISS index...",
  completed: "✓ Document indexed successfully",
  error: "",
};

export const useKnowledgeStore = create<KnowledgeStore>((set, get) => ({
  expandedChunkId: null,
  uploadPhase: "idle",
  uploadProgress: 0,
  uploadFilename: "",
  uploadError: "",
  documents: [],

  setExpandedChunkId: (id) => set({ expandedChunkId: id }),

  toggleExpandedChunk: (id) =>
    set((state) => ({
      expandedChunkId: state.expandedChunkId === id ? null : id,
    })),

  resetUpload: () =>
    set({
      uploadPhase: "idle",
      uploadProgress: 0,
      uploadFilename: "",
      uploadError: "",
    }),

  fetchDocuments: async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/knowledge/documents`);
      if (!res.ok) return;
      const data = await res.json();
      set({ documents: data.documents ?? [] });
    } catch {
      // silently fail — documents list is non-critical
    }
  },

  deleteDocument: async (documentId: string) => {
    try {
      const res = await fetch(`${API_BASE_URL}/knowledge/document/${documentId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        set((state) => ({
          documents: state.documents.filter((d) => d.document_id !== documentId),
        }));
      }
    } catch {
      // silently fail
    }
  },

  uploadDocument: async (file: File) => {
    set({ uploadPhase: "uploading", uploadProgress: 5, uploadFilename: file.name, uploadError: "" });

    return new Promise<void>((resolve, reject) => {
      const formData = new FormData();
      formData.append("file", file);

      const xhr = new XMLHttpRequest();

      // Simulate phased progress while waiting for the backend
      let progressInterval: ReturnType<typeof setInterval> | null = null;
      let currentProgress = 5;

      const phases: { progress: number; phase: UploadPhase }[] = [
        { progress: 20, phase: "uploading" },
        { progress: 40, phase: "extracting" },
        { progress: 55, phase: "chunking" },
        { progress: 70, phase: "embedding" },
        { progress: 88, phase: "updating_index" },
      ];

      let phaseIndex = 0;

      // Advance phase simulation every 1.5 seconds
      progressInterval = setInterval(() => {
        if (phaseIndex < phases.length) {
          const { progress, phase } = phases[phaseIndex];
          set({ uploadProgress: progress, uploadPhase: phase });
          phaseIndex++;
        }
      }, 1500);

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const uploadPct = Math.round((event.loaded / event.total) * 20);
          currentProgress = Math.max(currentProgress, 5 + uploadPct);
          set({ uploadProgress: currentProgress });
        }
      };

      xhr.onload = () => {
        if (progressInterval) clearInterval(progressInterval);

        if (xhr.status === 200) {
          const data = JSON.parse(xhr.responseText);
          const newDoc: UploadedDocument = {
            document_id: data.document_id,
            filename: data.filename,
            sha256: "",
            uploaded_at: new Date().toISOString(),
            file_size: file.size,
            page_count: 0,
            chunk_count: data.chunks_added,
            embedding_model: "",
            status: "indexed",
          };
          set((state) => ({
            uploadPhase: "completed",
            uploadProgress: 100,
            documents: [newDoc, ...state.documents],
          }));
          // Refresh full document metadata from server
          get().fetchDocuments();
          setTimeout(() => set({ uploadPhase: "idle", uploadProgress: 0 }), 4000);
          resolve();
        } else {
          let detail = "Upload failed.";
          try {
            detail = JSON.parse(xhr.responseText).detail || detail;
          } catch {}
          set({ uploadPhase: "error", uploadError: detail, uploadProgress: 0 });
          setTimeout(() => set({ uploadPhase: "idle" }), 5000);
          reject(new Error(detail));
        }
      };

      xhr.onerror = () => {
        if (progressInterval) clearInterval(progressInterval);
        const msg = "Network error. Could not reach the backend.";
        set({ uploadPhase: "error", uploadError: msg, uploadProgress: 0 });
        setTimeout(() => set({ uploadPhase: "idle" }), 5000);
        reject(new Error(msg));
      };

      xhr.open("POST", `${API_BASE_URL}/upload`);
      xhr.send(formData);
    });
  },
}));
