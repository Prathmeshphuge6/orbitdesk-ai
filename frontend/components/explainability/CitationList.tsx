import { memo } from "react";
import type { Citation } from "../../types/chat";
import { CitationCard } from "./CitationCard";

interface CitationListProps {
  citations: Citation[];
  expandedCitationId: string | null;
  selectedCitationId: string | null;
  onToggleCitation: (id: string) => void;
}

export const CitationList = memo(function CitationList({
  citations,
  expandedCitationId,
  selectedCitationId,
  onToggleCitation,
}: CitationListProps) {
  if (!citations.length) {
    return null;
  }

  return (
    <div className="flex flex-col gap-3">
      {citations.map((citation, index) => (
        <CitationCard
          key={citation.id}
          citation={citation}
          citationNumber={index + 1}
          isExpanded={expandedCitationId === citation.id}
          isSelected={selectedCitationId === citation.id}
          onToggle={() => onToggleCitation(citation.id)}
        />
      ))}
    </div>
  );
});
