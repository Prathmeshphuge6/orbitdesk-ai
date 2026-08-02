import { create } from "zustand";
import type { ConversationState } from "../types/conversation";
import { Service } from "../services";

interface ConversationStore extends ConversationState {
  initialize: () => Promise<void>;
  setActiveConversationId: (id: string | null) => void;
}

export const useConversationStore = create<ConversationStore>((set) => ({
  conversationHistory: [],
  recentPrompts: [],
  promptExamples: [],
  activeConversationId: null,

  initialize: async () => {
    try {
      const [recentPrompts, promptExamples] = await Promise.all([
        Service.getRecentPrompts(),
        Service.getPromptExamples(),
      ]);
      set({ recentPrompts, promptExamples });
    } catch (error) {
      console.error("Failed to load conversation data", error);
    }
  },

  setActiveConversationId: (id: string | null) => {
    set({ activeConversationId: id });
  },
}));
