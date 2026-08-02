import { create } from "zustand";
import type { KnowledgeState } from "../types/knowledge";

interface KnowledgeStore extends KnowledgeState {
  setExpandedChunkId: (id: string | null) => void;
  toggleExpandedChunk: (id: string) => void;
}

export const useKnowledgeStore = create<KnowledgeStore>((set) => ({
  expandedChunkId: null,

  setExpandedChunkId: (id) => set({ expandedChunkId: id }),
  
  toggleExpandedChunk: (id) => set((state) => ({ 
    expandedChunkId: state.expandedChunkId === id ? null : id 
  })),
}));
