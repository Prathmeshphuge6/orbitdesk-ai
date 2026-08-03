"use client";

import { useEvaluation } from "../../hooks/useEvaluation";
import { VerificationSummary } from "./VerificationSummary";
import { CitationSummary } from "./CitationSummary";
import { MetricGrid } from "./MetricGrid";
import { MetricCard } from "./MetricCard";
import { LatencyChart } from "./LatencyChart";
import { EvaluationEmpty } from "./EvaluationEmpty";
import { RefreshCw, BarChart2 } from "lucide-react";

export function EvaluationDashboard() {
  const { data, isLoading, errorType, errorMessage, backendHealth, currentModel, embeddingModel, refreshMetrics } = useEvaluation();

  return (
    <div className="flex flex-col h-full w-full bg-[var(--bg-primary)] overflow-y-auto p-6 md:p-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-[24px] font-bold text-[var(--text-primary)] flex items-center gap-2.5 tracking-tight">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[var(--accent-subtle)] text-[var(--accent)] border border-[var(--accent-border)]">
              <BarChart2 size={16} strokeWidth={2.5} />
            </div>
            Evaluation Dashboard
          </h1>
          <p className="text-[14px] text-[var(--text-secondary)] mt-2 font-medium">
            RAG Pipeline Performance Metrics
          </p>
        </div>
        
        <button 
          onClick={refreshMetrics}
          disabled={isLoading}
          className="header-action-btn header-action-btn--accent h-9 px-4"
          aria-label="Refresh metrics"
        >
          <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} strokeWidth={2.5} />
          Refresh
        </button>
      </div>

      {(errorType || !data) ? (
        <EvaluationEmpty errorType={errorType} errorMessage={errorMessage} onRefresh={refreshMetrics} />
      ) : (
        <div className="flex flex-col w-full max-w-6xl space-y-3 animate-in fade-in duration-300">
          <VerificationSummary 
            lastUpdated={data.lastUpdated}
            backendHealth={backendHealth}
            currentModel={currentModel}
            embeddingModel={embeddingModel}
          />
          
          <CitationSummary 
            citationAccuracy={data.metrics.citationAccuracy}
            retrievalSuccessRate={data.metrics.retrievalSuccessRate}
          />

          <MetricGrid>
            <MetricCard 
              title="JSON Validity" 
              value={`${data.metrics.jsonValidity.toFixed(1)}%`} 
              progress={data.metrics.jsonValidity}
              progressColor="bg-[var(--success)]"
            />
            <MetricCard 
              title="Retry Count" 
              value={data.metrics.retryCount} 
              subtitle="Total API retries"
            />
            <MetricCard 
              title="Escalation Rate" 
              value={`${data.metrics.escalationRate.toFixed(1)}%`} 
              progress={data.metrics.escalationRate}
              progressColor="bg-[var(--warning)]"
              subtitle="Fallback to human"
            />
            <MetricCard 
              title="Questions Processed" 
              value={data.metrics.questionsProcessed.toLocaleString()} 
              subtitle="Total volume"
            />
          </MetricGrid>

          <LatencyChart averageLatency={data.metrics.averageLatency} />
        </div>
      )}
    </div>
  );
}
