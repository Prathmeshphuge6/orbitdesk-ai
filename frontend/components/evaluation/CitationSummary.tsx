"use client";

import { MetricCard } from "./MetricCard";

interface CitationSummaryProps {
  citationAccuracy: number;
  retrievalSuccessRate: number;
}

export function CitationSummary({ citationAccuracy, retrievalSuccessRate }: CitationSummaryProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
      <MetricCard 
        title="Retrieval Success Rate" 
        value={`${retrievalSuccessRate.toFixed(1)}%`} 
        progress={retrievalSuccessRate}
        progressColor="bg-blue-500"
      />
      <MetricCard 
        title="Citation Accuracy" 
        value={`${citationAccuracy.toFixed(1)}%`} 
        progress={citationAccuracy}
        progressColor="bg-indigo-500"
      />
    </div>
  );
}
