"use client";

import { memo, useEffect } from "react";
import { CircleCheck, CircleX } from "lucide-react";

import { useSystem } from "../../../hooks/useSystem";

export const ConversationHeader = memo(function ConversationHeader() {
  const { currentModel, embeddingModel, vectorDatabase, backendHealth, initialize } = useSystem();

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <header className="conversation-header">
      <div className="conversation-header__identity">
        <p className="conversation-header__eyebrow">OrbitDesk AI Workspace</p>
        <h1>Enterprise Knowledge Assistant</h1>
      </div>

      <dl className="conversation-header__metadata">
        <div className="conversation-header__metadata-item">
          <dt>Current model</dt>
          <dd>{currentModel || "Loading..."}</dd>
        </div>
        <div className="conversation-header__metadata-item">
          <dt>Embedding model</dt>
          <dd>{embeddingModel || "Loading..."}</dd>
        </div>
        <div className="conversation-header__metadata-item">
          <dt>Vector database</dt>
          <dd>{vectorDatabase || "Loading..."}</dd>
        </div>
        <div className="conversation-header__metadata-item">
          <dt>Status</dt>
          <dd className="conversation-header__status">
            {backendHealth === "healthy" ? (
              <CircleCheck aria-hidden="true" size={14} strokeWidth={2} />
            ) : (
              <CircleX aria-hidden="true" size={14} strokeWidth={2} />
            )}
            {backendHealth === "healthy" ? "Operational" : backendHealth === "unknown" ? "Checking..." : "Degraded"}
          </dd>
        </div>
      </dl>
    </header>
  );
});
