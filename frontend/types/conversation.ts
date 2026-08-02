export interface PromptExample {
  category: string;
  description: string;
  id: string;
  title: string;
  value: string;
}

export interface RecentPrompt {
  id: string;
  value: string;
}

export interface ConversationState {
  conversationHistory: any[]; // Future implementation
  recentPrompts: RecentPrompt[];
  promptExamples: PromptExample[];
  activeConversationId: string | null;
}
