import { apiClient } from "./client";

import type { EvaluationReportResponse } from "./types";

export const APIEvaluationService = {
  async getEvaluationReport(): Promise<EvaluationReportResponse> {
    return apiClient.get<EvaluationReportResponse>("/evaluation");
  },
  
  async getMetrics(): Promise<{ metrics: Record<string, any> }> {
    return apiClient.get<{ metrics: Record<string, any> }>("/metrics");
  }
};
