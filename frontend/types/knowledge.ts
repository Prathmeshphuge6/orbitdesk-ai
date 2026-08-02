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
