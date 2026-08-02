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
    <div className="flex flex-col h-full w-full bg-[var(--bg-primary)] overflow-y-auto p-6 md:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] flex items-center gap-2">
            <BarChart2 className="text-[var(--brand-primary)]" />
            Evaluation Dashboard
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            RAG Pipeline Performance Metrics
          </p>
        </div>
        
        <button 
          onClick={refreshMetrics}
          disabled={isLoading}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-primary)] rounded-md hover:bg-[var(--bg-hover)] transition-colors text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[var(--brand-primary)] disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Refresh metrics"
        >
          <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {(errorType || !data) ? (
        <EvaluationEmpty errorType={errorType} errorMessage={errorMessage} onRefresh={refreshMetrics} />
      ) : (
        <div className="flex flex-col w-full max-w-6xl mx-auto space-y-2 animate-in fade-in duration-300">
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
              progressColor="bg-green-500"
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
              progressColor="bg-orange-500"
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
