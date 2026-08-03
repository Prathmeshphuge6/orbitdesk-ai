"use client";

import { ActivitySquare, ServerCrash, AlertCircle, RefreshCw } from "lucide-react";
import type { EvaluationErrorType } from "../../types/evaluation";

interface EvaluationEmptyProps {
  errorType: EvaluationErrorType;
  errorMessage: string | null;
  onRefresh: () => void;
}

export function EvaluationEmpty({ errorType, errorMessage, onRefresh }: EvaluationEmptyProps) {
  let Icon = ActivitySquare;
  let title = "No Evaluation Data";
  let description = "Evaluation metrics are currently unavailable.";

  if (errorType === "offline") {
    Icon = ServerCrash;
    title = "Backend Offline";
    description = errorMessage || "The backend service is currently unreachable.";
  } else if (errorType === "failed") {
    Icon = AlertCircle;
    title = "Evaluation Failed";
    description = errorMessage || "Failed to load evaluation metrics from the backend.";
  } else if (errorType === "empty") {
    Icon = ActivitySquare;
    title = "No Data";
    description = errorMessage || "The backend returned an empty evaluation report.";
  }

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center p-8 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl mt-6">
      <div className="w-16 h-16 bg-[var(--bg-hover)] rounded-full flex items-center justify-center mb-4 text-[var(--text-muted)]">
        <Icon size={28} strokeWidth={2} />
      </div>
      <h2 className="text-[16px] font-semibold text-[var(--text-primary)] mb-2">{title}</h2>
      <p className="text-[13px] text-[var(--text-secondary)] max-w-md mb-6">{description}</p>
      
      <button 
        onClick={onRefresh}
        className="header-action-btn header-action-btn--accent"
        aria-label="Refresh metrics"
      >
        <RefreshCw size={14} strokeWidth={2.5} />
        Refresh Metrics
      </button>
    </div>
  );
}
