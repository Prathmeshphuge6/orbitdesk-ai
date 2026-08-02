import { memo } from "react";
import type { KnowledgeChunk } from "../../types/knowledge";
import { SimilarityBadge } from "./SimilarityBadge";
import { ChunkViewer } from "./ChunkViewer";
import { ChevronDown, ChevronUp, FileText } from "lucide-react";

interface KnowledgeCardProps {
  chunk: KnowledgeChunk;
  index: number;
  isExpanded: boolean;
  onToggle: (id: string) => void;
}

export const KnowledgeCard = memo(function KnowledgeCard({ 
  chunk, 
  index, 
  isExpanded, 
  onToggle 
}: KnowledgeCardProps) {
  return (
    <div className="flex flex-col overflow-hidden border border-[var(--border-subtle)] rounded-lg bg-[var(--bg-primary)] transition-shadow hover:shadow-sm">
      <button 
        type="button"
        onClick={() => onToggle(chunk.id)}
        className="flex items-center gap-3 p-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-inset"
        aria-expanded={isExpanded}
      >
        <span className="flex items-center justify-center shrink-0 w-6 h-6 rounded-full bg-[var(--bg-surface)] text-[var(--text-secondary)] text-xs font-bold border border-[var(--border-strong)]">
          {index + 1}
        </span>
        
        <div className="flex flex-col flex-1 min-w-0">
          <span className="text-sm font-semibold text-[var(--text-primary)] truncate" title={chunk.documentTitle || "Not Available"}>
            {chunk.documentTitle || "Not Available"}
          </span>
          <div className="flex items-center gap-2 mt-1">
            <SimilarityBadge score={chunk.similarityScore} />
            <span className="text-xs text-[var(--text-muted)] truncate flex items-center gap-1">
              <FileText className="w-3 h-3 inline" />
              {chunk.sourceId}
            </span>
          </div>
        </div>

        <div className="shrink-0 text-[var(--text-muted)] ml-2">
          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
      </button>

      {isExpanded && (
        <div className="px-4 pb-4">
          <ChunkViewer chunk={chunk} index={index} />
        </div>
      )}
    </div>
  );
});
