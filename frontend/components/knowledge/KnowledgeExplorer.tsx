import { memo } from "react";
import { useKnowledge } from "../../hooks/useKnowledge";
import { KnowledgeList } from "./KnowledgeList";
import { EmptyKnowledge } from "./EmptyKnowledge";
import { BookOpen, X } from "lucide-react";

export const KnowledgeExplorer = memo(function KnowledgeExplorer() {
  const { chunks, expandedChunkId, toggleExpandedChunk } = useKnowledge();

  return (
    <div className="flex flex-col h-full w-full max-w-sm border-l border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="flex items-center justify-between shrink-0 p-4 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-md bg-[var(--bg-hover)] text-[var(--text-primary)]">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Knowledge Explorer</h2>
            <p className="text-xs text-[var(--text-muted)]">RAG Retrieval Pipeline</p>
          </div>
        </div>
        <button 
          className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-md transition-colors"
          aria-label="Close knowledge explorer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col">
        {chunks.length > 0 ? (
          <KnowledgeList 
            chunks={chunks} 
            expandedChunkId={expandedChunkId} 
            onToggleChunk={toggleExpandedChunk} 
          />
        ) : (
          <EmptyKnowledge />
        )}
      </div>
    </div>
  );
});
