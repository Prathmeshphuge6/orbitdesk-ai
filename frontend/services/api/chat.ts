import { apiClient } from "./client";
import { promptExamples, recentPrompts } from "../mock/prompts";
import type { ChatMessage, Citation } from "../../types/chat";
import type { PromptExample, RecentPrompt } from "../../types/conversation";

import type { ChatResponse } from "./types";

export const APIChatService = {
  async getMessages(): Promise<ChatMessage[]> {
    return [];
  },
  
  async getCitations(): Promise<Citation[]> {
    return [];
  },
  
  async sendMessage(content: string): Promise<ChatMessage> {
    const response = await apiClient.post<ChatResponse>("/chat", { question: content });
    
    return {
      id: `assistant-${Date.now()}`,
      role: "assistant",
      content: response.answer,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      citations: response.citations.map((c, i) => ({
        id: `citation-${Date.now()}-${i}`,
        sourceId: c.source_id,
        documentTitle: c.source_id, // We don't have titles from backend yet
        passage: c.passage || "",
      })),
    };
  },

  async getPromptExamples(): Promise<PromptExample[]> {
    return promptExamples;
  },

  async getRecentPrompts(): Promise<RecentPrompt[]> {
    return recentPrompts;
  }
};
