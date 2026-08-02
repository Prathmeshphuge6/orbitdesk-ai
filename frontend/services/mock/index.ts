import { mockCitations } from "./citations";
import { mockConversation, workspaceMetadata } from "./conversation";
import { promptExamples, recentPrompts } from "./prompts";

import type { ChatMessage, Citation } from "../../types/chat";
import type { PromptExample, RecentPrompt } from "../../types/conversation";
import type { APIStatus } from "../../types/system";

export const MockService = {
  // Chat
  async getMessages(): Promise<ChatMessage[]> {
    return new Promise((resolve) => setTimeout(() => resolve(mockConversation), 100));
  },
  
  async getCitations(): Promise<Citation[]> {
    return new Promise((resolve) => setTimeout(() => resolve(mockCitations), 100));
  },
  
  async sendMessage(content: string): Promise<ChatMessage> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          id: `mock-msg-${Date.now()}`,
          role: "assistant",
          content: `Mock response to: ${content}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        });
      }, 600);
    });
  },

  // Conversation
  async getPromptExamples(): Promise<PromptExample[]> {
    return new Promise((resolve) => setTimeout(() => resolve(promptExamples), 100));
  },

  async getRecentPrompts(): Promise<RecentPrompt[]> {
    return new Promise((resolve) => setTimeout(() => resolve(recentPrompts), 100));
  },

  // System
  async getSystemStatus(): Promise<{
    backendHealth: APIStatus;
    currentModel: string;
    embeddingModel: string;
    vectorDatabase: string;
  }> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          backendHealth: "healthy",
          currentModel: workspaceMetadata.find(m => m.label === "Current model")?.value || "",
          embeddingModel: workspaceMetadata.find(m => m.label === "Embedding model")?.value || "",
          vectorDatabase: workspaceMetadata.find(m => m.label === "Vector database")?.value || "",
        });
      }, 100);
    });
  },

  // Evaluation
  async getEvaluationReport(): Promise<any> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          metrics: {
            retrievalSuccessRate: 92.5,
            citationAccuracy: 88.0,
            jsonValidity: 100.0,
            averageLatency: 450,
            retryCount: 12,
            escalationRate: 3.2,
            questionsProcessed: 1240,
          },
          results: [],
        });
      }, 500);
    });
  },

  async getMetrics(): Promise<any> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          metrics: {
            retrievalSuccessRate: 92.5,
            citationAccuracy: 88.0,
            jsonValidity: 100.0,
            averageLatency: 450,
            retryCount: 12,
            escalationRate: 3.2,
            questionsProcessed: 1240,
          },
        });
      }, 500);
    });
  }
};
