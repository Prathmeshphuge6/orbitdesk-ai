"use client";

import { memo } from "react";
import { useExplainability } from "../../hooks/useExplainability";
import { CitationList } from "./CitationList";
import { EmptyExplainability } from "./EmptyExplainability";
import { ResponseSummary } from "./ResponseSummary";
import { BookOpen, X } from "lucide-react";

export const ExplainabilityPanel = memo(function ExplainabilityPanel() {
  const { citations, expandedCitationId, selectedCitationId, summaryData, toggleExpandCitation } = useExplainability();

  return (
    <div className="flex flex-col h-full w-full max-w-sm border-l border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="flex items-center justify-between shrink-0 p-4 border-b border-[var(--border-subtle)] bg-[var(--bg-primary)]">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-md bg-[var(--bg-hover)] text-[var(--text-primary)]">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">Evidence</h2>
            <p className="text-xs text-[var(--text-muted)]">Sources</p>
          </div>
        </div>
        <button 
          className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded-md transition-colors"
          aria-label="Close explainability panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col">
        <ResponseSummary summaryData={summaryData} />
        {citations.length > 0 ? (
          <CitationList 
            citations={citations} 
            expandedCitationId={expandedCitationId}
            selectedCitationId={selectedCitationId}
            onToggleCitation={toggleExpandCitation} 
          />
        ) : (
          <EmptyExplainability />
        )}
      </div>
    </div>
  );
});
