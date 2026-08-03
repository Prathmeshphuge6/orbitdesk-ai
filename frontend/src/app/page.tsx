"use client";

import { ChatContainer } from "../../components/workspace/chat/ChatContainer";
import { ConversationHeader } from "../../components/workspace/chat/ConversationHeader";
import { PromptExperience } from "../../components/workspace/prompt/PromptExperience";
import { ExplainabilityPanel } from "../../components/explainability/ExplainabilityPanel";
import { KnowledgeExplorer } from "../../components/knowledge/KnowledgeExplorer";
import { EvaluationDashboard } from "../../components/evaluation/EvaluationDashboard";
import { AppSidebar } from "../../components/sidebar/AppSidebar";
import { useUIStore } from "../../store/uiStore";

export default function Home() {
  const { selectedPanel, rightPanelOpen } = useUIStore();

  const isChatView = selectedPanel === "chat" || selectedPanel === "explainability";
  const isKnowledgeView = selectedPanel === "knowledge" || selectedPanel === "documents" || selectedPanel === "explorer";
  const isEvalView = selectedPanel === "evaluation";

  return (
    <div className="app-shell">
      {/* Left Sidebar */}
      <AppSidebar />

      {/* Main workspace */}
      <div className="workspace-shell">
        {isEvalView ? (
          <EvaluationDashboard />
        ) : isKnowledgeView ? (
          <>
            <ConversationHeader />
            <KnowledgeExplorer />
          </>
        ) : (
          <>
            <ConversationHeader />
            <ChatContainer />
            <PromptExperience />
          </>
        )}
      </div>

      {/* Right Panel — Evidence/Sources (chat view only) */}
      {isChatView && rightPanelOpen && (
        <div className="hidden md:flex w-80 lg:w-96 shrink-0 border-l border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <ExplainabilityPanel />
        </div>
      )}
    </div>
  );
}
