import { memo } from "react";
import type { KnowledgeChunk } from "../../types/knowledge";
import { FileText, Link } from "lucide-react";

interface CitationPanelProps {
  chunk: KnowledgeChunk;
  index: number;
}

export const CitationPanel = memo(function CitationPanel({ chunk, index }: CitationPanelProps) {
  return (
    <div className="flex flex-col gap-2 p-3 bg-[var(--bg-surface)] rounded-md border border-[var(--border-subtle)]">
      <div className="flex items-center gap-2 mb-1">
        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[var(--text-primary)] text-[var(--bg-primary)] text-xs font-bold">
          {index + 1}
        </span>
        <span className="text-sm font-semibold text-[var(--text-primary)]">Citation Source</span>
      </div>
      
      <div className="flex items-start gap-2">
        <FileText className="w-4 h-4 text-[var(--text-muted)] mt-0.5 shrink-0" />
        <div className="flex flex-col min-w-0">
          <span className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">Document</span>
          <span className="text-sm text-[var(--text-primary)] truncate" title={chunk.documentTitle || "Not Available"}>
            {chunk.documentTitle || "Not Available"}
          </span>
        </div>
      </div>
      
      <div className="flex items-start gap-2 mt-1">
        <Link className="w-4 h-4 text-[var(--text-muted)] mt-0.5 shrink-0" />
        <div className="flex flex-col min-w-0">
          <span className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">Source ID</span>
          <span className="text-sm text-[var(--text-secondary)] font-mono truncate" title={chunk.sourceId}>
            {chunk.sourceId}
          </span>
        </div>
      </div>
    </div>
  );
});
