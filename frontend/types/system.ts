export type APIStatus = "healthy" | "degraded" | "down" | "unknown";

export interface SystemState {
  backendHealth: APIStatus;
  currentModel: string;
  embeddingModel: string;
  vectorDatabase: string;
}
