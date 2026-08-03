import { memo } from "react";
import { FileText, ExternalLink } from "lucide-react";
import type { Citation } from "../../../types/chat";

interface CitationBadgeProps {
  citation: Citation;
}

export const CitationBadge = memo(function CitationBadge({ citation }: CitationBadgeProps) {
  const tooltipId = `citation-${citation.id}`;

  return (
    <span className="citation-badge">
      <button aria-describedby={tooltipId} aria-label={`View source ${citation.sourceId}`} type="button">
        <FileText size={11} strokeWidth={2.5} style={{ opacity: 0.6 }} />
        {citation.sourceId.replace(".pdf", "")}
      </button>
      
      {/* Perplexity-style rich tooltip/popover */}
      <div className="citation-badge__tooltip" id={tooltipId} role="tooltip">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 text-[var(--text-primary)]">
            <div className="flex items-center justify-center w-6 h-6 rounded-md bg-[var(--accent-subtle)] text-[var(--accent)]">
              <FileText size={12} strokeWidth={2} />
            </div>
            <strong className="truncate max-w-[200px]" title={citation.sourceId}>
              {citation.sourceId}
            </strong>
          </div>
          <ExternalLink size={14} className="text-[var(--text-muted)] mt-1 shrink-0" />
        </div>
        
        <p className="text-[12.5px] leading-relaxed text-[var(--text-secondary)] line-clamp-4">
          {citation.passage || "No preview available for this chunk."}
        </p>
        
        <div className="flex items-center gap-3 mt-2 pt-2 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)] font-medium">
          <span>{citation.passage?.length || 0} characters</span>
          <span>•</span>
          <span className="text-[var(--accent)] cursor-pointer hover:underline">Read more</span>
        </div>
      </div>
    </span>
  );
});
