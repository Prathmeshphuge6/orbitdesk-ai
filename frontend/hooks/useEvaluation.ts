"use client";

import { useState, useCallback, useEffect } from "react";
import { Service } from "../services";
import { useSystemStore } from "../store/systemStore";
import type { EvaluationState, EvaluationErrorType } from "../types/evaluation";

export function useEvaluation() {
  const [state, setState] = useState<EvaluationState>({
    data: null,
    isLoading: true,
    errorType: null,
    errorMessage: null,
  });

  const { backendHealth, currentModel, embeddingModel } = useSystemStore();

  const fetchMetrics = useCallback(async () => {
    setState((prev) => ({ ...prev, isLoading: true, errorType: null, errorMessage: null }));
    
    // Check if backend is offline first
    if (backendHealth === "down") {
      setState({
        data: null,
        isLoading: false,
        errorType: "offline",
        errorMessage: "Backend is currently offline. Cannot fetch evaluation metrics.",
      });
      return;
    }

    try {
      const response = await Service.getEvaluationReport();
      
      if (!response || !response.metrics || Object.keys(response.metrics).length === 0) {
        setState({
          data: null,
          isLoading: false,
          errorType: "empty",
          errorMessage: "No evaluation data available.",
        });
        return;
      }

      // Map backend metrics to our frontend interface. 
      // Assuming backend uses snake_case or similar, we map it. 
      // If backend uses camelCase, we can just use it directly, but let's provide safe defaults.
      const rawMetrics = response.metrics;
      
      setState({
        data: {
          metrics: {
            retrievalSuccessRate: rawMetrics.retrievalSuccessRate ?? rawMetrics.retrieval_success_rate ?? 0,
            citationAccuracy: rawMetrics.citationAccuracy ?? rawMetrics.citation_accuracy ?? 0,
            jsonValidity: rawMetrics.jsonValidity ?? rawMetrics.json_validity ?? 0,
            averageLatency: rawMetrics.averageLatency ?? rawMetrics.average_latency ?? 0,
            retryCount: rawMetrics.retryCount ?? rawMetrics.retry_count ?? 0,
            escalationRate: rawMetrics.escalationRate ?? rawMetrics.escalation_rate ?? 0,
            questionsProcessed: rawMetrics.questionsProcessed ?? rawMetrics.questions_processed ?? 0,
          },
          lastUpdated: new Date().toLocaleTimeString(),
        },
        isLoading: false,
        errorType: null,
        errorMessage: null,
      });

    } catch (err: any) {
      setState({
        data: null,
        isLoading: false,
        errorType: "failed",
        errorMessage: err.message || "Failed to fetch evaluation metrics.",
      });
    }
  }, [backendHealth]);

  useEffect(() => {
    fetchMetrics();
  }, [fetchMetrics]);

  return {
    ...state,
    backendHealth,
    currentModel,
    embeddingModel,
    refreshMetrics: fetchMetrics,
  };
}
