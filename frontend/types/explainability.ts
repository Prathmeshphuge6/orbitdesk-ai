import type { Citation } from "./chat";
import type { APIStatus } from "./system";

export interface ExplainabilitySummaryData {
  totalCitations: number;
  hasCitations: boolean;
  backendHealth: APIStatus;
  currentModel: string;
}

export interface ExplainabilityState {
  expandedCitationId: string | null;
}
