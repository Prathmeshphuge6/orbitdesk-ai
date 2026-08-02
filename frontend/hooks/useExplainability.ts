"use client";

import { useState, useMemo } from "react";
import { useChatStore } from "../store/chatStore";
import { useSystemStore } from "../store/systemStore";
import type { Citation } from "../types/chat";
import type { ExplainabilitySummaryData } from "../types/explainability";

export function useExplainability() {
  const { messages, selectedCitationId } = useChatStore();
  const { backendHealth, currentModel } = useSystemStore();

  const [expandedCitationId, setExpandedCitationId] = useState<string | null>(null);

  // Find the message that contains the currently selected citation, 
  // or default to the last assistant message that has citations.
  const activeMessage = useMemo(() => {
    if (selectedCitationId) {
      return messages.find((m) => m.citations?.some((c) => c.id === selectedCitationId));
    }
    // Fallback to the latest assistant message
    const assistantMessages = messages.filter((m) => m.role === "assistant");
    return assistantMessages.length > 0 ? assistantMessages[assistantMessages.length - 1] : undefined;
  }, [messages, selectedCitationId]);

  const citations: Citation[] = activeMessage?.citations || [];

  const summaryData: ExplainabilitySummaryData = {
    totalCitations: citations.length,
    hasCitations: citations.length > 0,
    backendHealth,
    currentModel,
  };

  const toggleExpandCitation = (id: string) => {
    setExpandedCitationId((prev) => (prev === id ? null : id));
  };

  return {
    citations,
    selectedCitationId,
    expandedCitationId,
    summaryData,
    toggleExpandCitation,
  };
}
