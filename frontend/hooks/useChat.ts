import { useChatStore } from "../store";

export function useChat() {
  const messages = useChatStore((state) => state.messages);
  const isLoading = useChatStore((state) => state.isLoading);
  const error = useChatStore((state) => state.error);
  const selectedCitationId = useChatStore((state) => state.selectedCitationId);
  
  const initialize = useChatStore((state) => state.initialize);
  const sendMessage = useChatStore((state) => state.sendMessage);
  const selectCitation = useChatStore((state) => state.selectCitation);
  const clearChat = useChatStore((state) => state.clearChat);

  return {
    messages,
    isLoading,
    error,
    selectedCitationId,
    initialize,
    sendMessage,
    selectCitation,
    clearChat,
  };
}
