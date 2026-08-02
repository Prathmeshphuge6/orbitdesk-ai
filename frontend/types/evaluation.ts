export type EvaluationErrorType = "offline" | "failed" | "empty" | null;

export interface EvaluationMetrics {
  retrievalSuccessRate: number;
  citationAccuracy: number;
  jsonValidity: number;
  averageLatency: number;
  retryCount: number;
  escalationRate: number;
  questionsProcessed: number;
}

export interface EvaluationData {
  metrics: EvaluationMetrics;
  lastUpdated: string;
}

export interface EvaluationState {
  data: EvaluationData | null;
  isLoading: boolean;
  errorType: EvaluationErrorType;
  errorMessage: string | null;
}
