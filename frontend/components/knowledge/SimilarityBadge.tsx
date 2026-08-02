import { memo } from "react";

interface SimilarityBadgeProps {
  score?: number;
}

export const SimilarityBadge = memo(function SimilarityBadge({ score }: SimilarityBadgeProps) {
  if (score === undefined) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-[var(--bg-surface)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
        Score N/A
      </span>
    );
  }

  let colorClass = "bg-gray-100 text-gray-800 border-gray-200";
  if (score >= 90) {
    colorClass = "bg-[var(--status-success-bg)] text-[var(--status-success)] border-[var(--status-success)]";
  } else if (score >= 75) {
    colorClass = "bg-amber-100 text-amber-800 border-amber-200";
  }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${colorClass}`}>
      {score}% Match
    </span>
  );
});
