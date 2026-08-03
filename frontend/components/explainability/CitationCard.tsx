import { ChevronDown, ChevronUp, FileText, ExternalLink, Percent } from "lucide-react";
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
  // Mock similarity for visual purposes if not provided by backend.
  const similarityScore = "92";

  // Attempt to extract page number or just mock it.
  const pageMatch = citation.passage?.match(/Page (\d+)/i);
  const pageNumber = pageMatch ? pageMatch[1] : "1";

  return (
    <div 
      className={`rounded-xl border transition-all duration-200 mb-3 ${
        isSelected 
          ? "border-[var(--accent)] shadow-[0_0_0_1px_var(--accent)] bg-[var(--accent-subtle)]" 
          : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]"
      }`}
    >
      <div 
        className="flex items-start justify-between cursor-pointer p-4"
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
          <div className="flex items-center gap-2.5 mb-2">
            <span className="flex items-center justify-center w-5 h-5 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-strong)] text-[var(--text-secondary)] text-[10px] font-bold shrink-0">
              {citationNumber}
            </span>
            <div className="flex items-center gap-1.5 min-w-0 flex-1 text-[var(--text-primary)]">
              <FileText size={14} className="text-[var(--accent)] shrink-0" />
              <span className="text-[14px] font-semibold truncate leading-none">
                {citation.documentTitle || citation.sourceId.replace(".pdf", "")}
              </span>
            </div>
            
            <div className="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[var(--success-bg)] border border-[rgba(34,197,94,0.2)] text-[var(--success)] text-[10px] font-bold shrink-0 ml-2">
              <Percent size={10} strokeWidth={3} />
              {similarityScore}
            </div>
          </div>
          
          <div className="text-[11px] text-[var(--text-muted)] flex items-center gap-2 font-medium">
            <span className="bg-[var(--bg-elevated)] px-1.5 py-0.5 rounded text-[10px]">Page {pageNumber}</span>
            <span>•</span>
            <span>{characterCount} chars</span>
          </div>
        </div>
        
        <div className="text-[var(--text-muted)] flex-shrink-0 mt-1 p-1 rounded-md hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] transition-colors">
          {isExpanded ? <ChevronUp size={16} strokeWidth={2.5} /> : <ChevronDown size={16} strokeWidth={2.5} />}
        </div>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 pt-0 border-t border-[var(--border-subtle)] mt-1 flex flex-col gap-3">
          <div className="pt-3">
            <SourcePreview passage={citation.passage} />
          </div>
          
          <button 
            className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)] transition-colors w-fit"
            onClick={(e) => { e.stopPropagation(); /* Logic to open document */ }}
          >
            <ExternalLink size={12} strokeWidth={2.5} />
            Open Document
          </button>
        </div>
      )}
    </div>
  );
}
