import { useConversationStore } from "../store";

export function useConversation() {
  const conversationHistory = useConversationStore((state) => state.conversationHistory);
  const recentPrompts = useConversationStore((state) => state.recentPrompts);
  const activeConversationId = useConversationStore((state) => state.activeConversationId);
  const promptExamples = useConversationStore((state) => state.promptExamples);
  
  const initialize = useConversationStore((state) => state.initialize);
  const setActiveConversationId = useConversationStore((state) => state.setActiveConversationId);

  return {
    conversationHistory,
    recentPrompts,
    activeConversationId,
    promptExamples,
    initialize,
    setActiveConversationId,
  };
}
