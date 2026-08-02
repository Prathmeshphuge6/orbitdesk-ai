import { memo } from "react";
import type { Citation } from "../../../types/chat";

interface CitationBadgeProps {
  citation: Citation;
}

export const CitationBadge = memo(function CitationBadge({ citation }: CitationBadgeProps) {
  const tooltipId = `citation-${citation.id}`;

  return (
    <span className="citation-badge">
      <button aria-describedby={tooltipId} aria-label={`View source ${citation.sourceId}`} type="button">
        {citation.sourceId}
      </button>
      <span className="citation-badge__tooltip" id={tooltipId} role="tooltip">
        <strong>{citation.documentTitle}</strong>
        <span>{citation.passage}</span>
      </span>
    </span>
  );
});
