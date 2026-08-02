"use client";

import { ChatContainer } from "../../components/workspace/chat/ChatContainer";
import { ConversationHeader } from "../../components/workspace/chat/ConversationHeader";
import { PromptExperience } from "../../components/workspace/prompt/PromptExperience";
import { ExplainabilityPanel } from "../../components/explainability/ExplainabilityPanel";
import { EvaluationDashboard } from "../../components/evaluation/EvaluationDashboard";
import { useUIStore } from "../../store/uiStore";

export default function Home() {
  const { selectedPanel } = useUIStore();

  return (
    <div className="flex h-screen w-full bg-[var(--bg-primary)] overflow-hidden">
      <div className="workspace-shell flex-1 min-w-0 flex flex-col">
        {selectedPanel === "evaluation" ? (
          <EvaluationDashboard />
        ) : (
          <>
            <ConversationHeader />
            <ChatContainer />
            <PromptExperience />
          </>
        )}
      </div>
      <div className="hidden md:flex w-80 lg:w-96 shrink-0 border-l border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <ExplainabilityPanel />
      </div>
    </div>
  );
}
