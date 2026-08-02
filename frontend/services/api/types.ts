export interface Citation {
  source_id: string;
  passage?: string;
}

export interface ChatResponse {
  answer: string;
  citations: Citation[];
  confidence: number;
  intent?: string;
  requires_human: boolean;
}

export interface HealthResponse {
  status: string;
  version: string;
}

export interface EvaluationReportResponse {
  metrics: Record<string, any>;
  results: Record<string, any>[];
}

export interface MetricResponse {
  metrics: Record<string, any>;
}
