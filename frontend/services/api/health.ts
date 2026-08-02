import { apiClient } from "./client";
import type { APIStatus, SystemState } from "../../types/system";

import type { HealthResponse } from "./types";

export const APIHealthService = {
  async getSystemStatus(): Promise<SystemState> {
    try {
      const response = await apiClient.get<HealthResponse>("/health");
      
      const isHealthy = response.status === "ok";
      
      return {
        backendHealth: isHealthy ? "healthy" : "degraded",
        currentModel: "llama-3-8b-instruct.gguf", // Backend doesn't expose these yet via health endpoint
        embeddingModel: "all-MiniLM-L6-v2",
        vectorDatabase: "FAISS",
      };
    } catch (error) {
      return {
        backendHealth: "down",
        currentModel: "",
        embeddingModel: "",
        vectorDatabase: "",
      };
    }
  }
};
