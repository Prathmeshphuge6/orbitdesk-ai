import { ChevronDown, ChevronUp } from "lucide-react";
import type { Citation } from "../../types/chat";
import { SourcePreview } from "./SourcePreview";

interface CitationCardProps {
  citation: Citation;
  citationNumber: number;
  isExpanded: boolean;
  isSelected: boolean;
  onToggle: () => void;
}

export function CitationCard({
  citation,
  citationNumber,
  isExpanded,
  isSelected,
  onToggle,
}: CitationCardProps) {
  const characterCount = citation.passage?.length || 0;

  return (
    <div 
      className={`p-4 rounded-lg border transition-colors ${
        isSelected 
          ? "border-[var(--brand-primary)] bg-[var(--brand-primary)]/5" 
          : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
      }`}
    >
      <div 
        className="flex items-start justify-between cursor-pointer"
        onClick={onToggle}
        role="button"
        tabIndex={0}
        aria-expanded={isExpanded}
        aria-label={`Toggle citation ${citationNumber}`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggle();
          }
        }}
      >
        <div className="flex-1 min-w-0 pr-4">
          <div className="flex items-center gap-2 mb-1">
            <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[var(--brand-primary)]/10 text-[var(--brand-primary)] text-xs font-medium">
              {citationNumber}
            </span>
            <span className="text-sm font-medium text-[var(--text-primary)] truncate">
              {citation.sourceId}
            </span>
          </div>
          <div className="text-xs text-[var(--text-tertiary)] flex items-center gap-2">
            <span>{characterCount} chars</span>
          </div>
        </div>
        <div className="text-[var(--text-tertiary)] flex-shrink-0 mt-1">
          {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </div>

      {isExpanded && <SourcePreview passage={citation.passage} />}
    </div>
  );
}
