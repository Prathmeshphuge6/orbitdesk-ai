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
      <div className="w-16 h-16 bg-[var(--bg-hover)] rounded-full flex items-center justify-center mb-4 text-[var(--text-tertiary)]">
        <Icon size={32} />
      </div>
      <h2 className="text-lg font-semibold text-[var(--text-primary)] mb-2">{title}</h2>
      <p className="text-sm text-[var(--text-secondary)] max-w-md mb-6">{description}</p>
      
      <button 
        onClick={onRefresh}
        className="flex items-center gap-2 px-4 py-2 bg-[var(--brand-primary)] text-white rounded-md hover:bg-opacity-90 transition-opacity text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] focus:ring-offset-2 focus:ring-offset-[var(--bg-surface)]"
        aria-label="Refresh metrics"
      >
        <RefreshCw size={16} />
        Refresh Metrics
      </button>
    </div>
  );
}
