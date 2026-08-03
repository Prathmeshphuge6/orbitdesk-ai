"use client";

import { memo, useState } from "react";
import { useExplainability } from "../../hooks/useExplainability";
import { CitationList } from "./CitationList";
import { EmptyExplainability } from "./EmptyExplainability";
import { ResponseSummary } from "./ResponseSummary";
import { BookOpen, PanelRightClose, Search, CheckCircle2 } from "lucide-react";
import { useUIStore } from "../../store/uiStore";

type Tab = "sources" | "citations" | "verification";

export const ExplainabilityPanel = memo(function ExplainabilityPanel() {
  const { citations, expandedCitationId, selectedCitationId, summaryData, toggleExpandCitation } = useExplainability();
  const toggleRightPanel = useUIStore((state) => state.toggleRightPanel);
  const [activeTab, setActiveTab] = useState<Tab>("sources");

  return (
    <div className="flex flex-col h-full w-full bg-[var(--bg-primary)]">
      <div className="flex items-center justify-between shrink-0 p-4 min-h-[56px] border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[var(--accent-subtle)] text-[var(--accent)] border border-[var(--accent-border)]">
            <BookOpen size={16} strokeWidth={2} />
          </div>
          <div>
            <h2 className="text-[15px] font-bold text-[var(--text-primary)] leading-tight tracking-tight">Evidence</h2>
            <p className="text-[12px] text-[var(--text-muted)] font-medium">Retrieval & Citations</p>
          </div>
        </div>
        <button 
          onClick={toggleRightPanel}
          className="header-action-btn"
          aria-label="Close evidence panel"
        >
          <PanelRightClose size={16} strokeWidth={2} />
        </button>
      </div>
      
      {/* Tabs */}
      <div className="flex items-center gap-6 px-4 border-b border-[var(--border-subtle)] shrink-0">
        <button 
          onClick={() => setActiveTab("sources")}
          className={`py-3 text-[12px] font-semibold transition-colors border-b-2 ${activeTab === "sources" ? "border-[var(--accent)] text-[var(--accent)]" : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"}`}
        >
          Sources
        </button>
        <button 
          onClick={() => setActiveTab("citations")}
          className={`py-3 text-[12px] font-semibold transition-colors border-b-2 flex items-center gap-1.5 ${activeTab === "citations" ? "border-[var(--accent)] text-[var(--accent)]" : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"}`}
        >
          <Search size={12} strokeWidth={2.5} /> Citations
        </button>
        <button 
          onClick={() => setActiveTab("verification")}
          className={`py-3 text-[12px] font-semibold transition-colors border-b-2 flex items-center gap-1.5 ${activeTab === "verification" ? "border-[var(--accent)] text-[var(--accent)]" : "border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]"}`}
        >
          <CheckCircle2 size={12} strokeWidth={2.5} /> Verification
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-5">
        {activeTab === "sources" && (
          <>
            <ResponseSummary summaryData={summaryData} />
            {citations.length > 0 ? (
              <div className="flex flex-col">
                <h3 className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-wider mb-3">Retrieved Documents ({citations.length})</h3>
                <CitationList 
                  citations={citations} 
                  expandedCitationId={expandedCitationId}
                  selectedCitationId={selectedCitationId}
                  onToggleCitation={toggleExpandCitation} 
                />
              </div>
            ) : (
              <EmptyExplainability />
            )}
          </>
        )}
        
        {activeTab === "citations" && (
           <div className="flex flex-col items-center justify-center h-full text-center p-6 text-[var(--text-muted)]">
             <Search size={24} className="mb-3 opacity-50" />
             <p className="text-[13px] font-medium">In-line citations will appear here.</p>
           </div>
        )}

        {activeTab === "verification" && (
           <div className="flex flex-col items-center justify-center h-full text-center p-6 text-[var(--text-muted)]">
             <CheckCircle2 size={24} className="mb-3 opacity-50" />
             <p className="text-[13px] font-medium">Fact-checking results will appear here.</p>
           </div>
        )}
      </div>
    </div>
  );
});
