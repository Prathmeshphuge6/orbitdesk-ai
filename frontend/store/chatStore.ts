import { create } from "zustand";
import type { ChatState, ChatMessage, Citation } from "../types/chat";
import { Service } from "../services";

interface ChatStore extends ChatState {
  // Actions
  initialize: () => Promise<void>;
  sendMessage: (content: string) => Promise<void>;
  selectCitation: (id: string | null) => void;
  clearChat: () => void;
}

export const useChatStore = create<ChatStore>((set, get) => ({
  messages: [],
  isLoading: false,
  error: null,
  selectedCitationId: null,

  initialize: async () => {
    set({ isLoading: true, error: null });
    try {
      const messages = await Service.getMessages();
      set({ messages, isLoading: false });
    } catch (error) {
      set({ error: "Failed to load chat history.", isLoading: false });
    }
  },

  sendMessage: async (content: string) => {
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    set((state) => ({
      messages: [...state.messages, userMessage],
      isLoading: true,
      error: null,
    }));

    try {
      const response = await Service.sendMessage(content);
      set((state) => ({
        messages: [...state.messages, response],
        isLoading: false,
      }));
    } catch (error) {
      set({ error: "Failed to send message.", isLoading: false });
    }
  },

  selectCitation: (id: string | null) => {
    set({ selectedCitationId: id });
  },

  clearChat: () => {
    set({ messages: [], selectedCitationId: null, error: null });
  },
}));
