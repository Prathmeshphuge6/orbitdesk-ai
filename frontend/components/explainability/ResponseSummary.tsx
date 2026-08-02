import type { ExplainabilitySummaryData } from "../../types/explainability";
import { Server, Database, CheckCircle, XCircle, Activity } from "lucide-react";

interface ResponseSummaryProps {
  summaryData: ExplainabilitySummaryData;
}

export function ResponseSummary({ summaryData }: ResponseSummaryProps) {
  const { totalCitations, hasCitations, backendHealth, currentModel } = summaryData;

  const getHealthIcon = () => {
    switch (backendHealth) {
      case "healthy":
        return <CheckCircle size={14} className="text-emerald-500" />;
      case "degraded":
        return <Activity size={14} className="text-amber-500" />;
      case "down":
        return <XCircle size={14} className="text-rose-500" />;
      default:
        return <Activity size={14} className="text-[var(--text-tertiary)]" />;
    }
  };

  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg p-4 mb-6">
      <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-3">Response Verification</h3>
      
      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-[var(--text-secondary)] flex items-center gap-2">
            <Database size={14} />
            Citations
          </span>
          <span className="font-medium text-[var(--text-primary)]">
            {hasCitations ? `${totalCitations} references` : "None"}
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-[var(--text-secondary)] flex items-center gap-2">
            <Server size={14} />
            Backend Health
          </span>
          <span className="font-medium text-[var(--text-primary)] flex items-center gap-1.5 capitalize">
            {getHealthIcon()}
            {backendHealth || "Not Available"}
          </span>
        </div>

        <div className="flex items-center justify-between text-sm">
          <span className="text-[var(--text-secondary)] flex items-center gap-2">
            <Activity size={14} />
            Model
          </span>
          <span className="font-medium text-[var(--text-primary)]">
            {currentModel || "Not Available"}
          </span>
        </div>
      </div>
    </div>
  );
}
