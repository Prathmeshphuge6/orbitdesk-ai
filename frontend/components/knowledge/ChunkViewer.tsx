import { memo } from "react";
import type { KnowledgeChunk } from "../../types/knowledge";
import { CitationPanel } from "./CitationPanel";
import { MetadataPanel } from "./MetadataPanel";
import { AlignLeft } from "lucide-react";

interface ChunkViewerProps {
  chunk: KnowledgeChunk;
  index: number;
}

export const ChunkViewer = memo(function ChunkViewer({ chunk, index }: ChunkViewerProps) {
  return (
    <div className="flex flex-col gap-4 mt-4 pt-4 border-t border-[var(--border-subtle)] animate-in fade-in slide-in-from-top-2 duration-200">
      <CitationPanel chunk={chunk} index={index} />
      
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[var(--text-primary)]">
            <AlignLeft className="w-4 h-4" />
            <span className="text-sm font-semibold">Retrieved Content</span>
          </div>
          <span className="text-xs text-[var(--text-muted)]">
            {chunk.characterCount} chars
          </span>
        </div>
        
        <div className="p-4 bg-[var(--bg-surface)] rounded-md border border-[var(--border-subtle)] text-sm text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap">
          {chunk.passage || <span className="italic text-[var(--text-muted)]">Content not available</span>}
        </div>
      </div>
      
      <MetadataPanel chunk={chunk} />
    </div>
  );
});
