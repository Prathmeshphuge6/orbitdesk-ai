export type ConversationRole = "user" | "assistant" | "system";

export interface Citation {
  id: string;
  sourceId: string;
  documentTitle: string;
  passage: string;
}

export interface ChatMessage {
  id: string;
  role: ConversationRole;
  content: string;
  timestamp: string;
  citations?: Citation[];
}

export interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  error: string | null;
  selectedCitationId: string | null;
}
