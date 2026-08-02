import { useKnowledgeStore } from "../store/knowledgeStore";
import { useChatStore } from "../store/chatStore";
import { useMemo } from "react";
import type { KnowledgeChunk } from "../types/knowledge";
import type { Citation } from "../types/chat";

export function useKnowledge() {
  const expandedChunkId = useKnowledgeStore((state) => state.expandedChunkId);
  const setExpandedChunkId = useKnowledgeStore((state) => state.setExpandedChunkId);
  const toggleExpandedChunk = useKnowledgeStore((state) => state.toggleExpandedChunk);
  
  const messages = useChatStore((state) => state.messages);
  const selectedCitationId = useChatStore((state) => state.selectedCitationId);

  const chunks = useMemo(() => {
    let sourceCitations: Citation[] = [];

    if (selectedCitationId) {
      // Find the message containing the selected citation
      const message = messages.find((m) => 
        m.citations?.some((c) => c.id === selectedCitationId)
      );
      if (message && message.citations) {
        sourceCitations = message.citations;
      }
    } else {
      // Otherwise, just find the latest assistant message with citations
      const reversedMessages = [...messages].reverse();
      const lastAssistant = reversedMessages.find((m) => m.role === "assistant" && m.citations && m.citations.length > 0);
      if (lastAssistant && lastAssistant.citations) {
        sourceCitations = lastAssistant.citations;
      }
    }

    return sourceCitations.map((citation): KnowledgeChunk => ({
      ...citation,
      characterCount: citation.passage ? citation.passage.length : 0,
    }));
  }, [messages, selectedCitationId]);

  return {
    chunks,
    expandedChunkId,
    setExpandedChunkId,
    toggleExpandedChunk,
  };
}
