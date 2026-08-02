import { useChatStore, useConversationStore } from "../store";

export function usePrompt() {
  const promptExamples = useConversationStore((state) => state.promptExamples);
  const recentPrompts = useConversationStore((state) => state.recentPrompts);
  const sendMessage = useChatStore((state) => state.sendMessage);
  const isLoading = useChatStore((state) => state.isLoading);

  return {
    promptExamples,
    recentPrompts,
    sendMessage,
    isLoading,
  };
}
