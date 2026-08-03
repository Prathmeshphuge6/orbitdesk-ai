"use client";

import { memo, useEffect } from "react";
import { BookOpen, Moon, Bell } from "lucide-react";

import { useSystem } from "../../../hooks/useSystem";
import { useUIStore } from "../../../store/uiStore";

export const ConversationHeader = memo(function ConversationHeader() {
  const { embeddingModel, vectorDatabase, backendHealth, initialize } = useSystem();
  const rightPanelOpen = useUIStore((state) => state.rightPanelOpen);
  const toggleRightPanel = useUIStore((state) => state.toggleRightPanel);
  


  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <header className="conversation-header">
      <div className="conversation-header__identity">
        <p className="conversation-header__eyebrow">OrbitDesk AI</p>
        <h1>Knowledge Assistant</h1>
      </div>

      <div className="flex items-center gap-2">
        <span className="conversation-header__pill" title={`Vector DB: ${vectorDatabase}`}>
          <DatabaseIcon />
          FAISS
        </span>
        <span className="conversation-header__pill" title={`Embedding: ${embeddingModel}`}>
          <LayersIcon />
          bge-small
        </span>
        <span className={`conversation-header__pill ${backendHealth === "healthy" ? "conversation-header__pill--success" : "conversation-header__pill--error"}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden="true" />
          {backendHealth === "healthy" ? "Operational" : backendHealth === "unknown" ? "Checking..." : "Degraded"}
        </span>

        {/* Separator */}
        <div className="w-[1px] h-4 bg-[var(--border-subtle)] mx-2" />

        <div className="flex items-center gap-1">
          <button className="header-action-btn" title="Toggle theme" aria-label="Toggle theme">
            <Moon size={15} strokeWidth={2} />
          </button>
          
          <button className="header-action-btn relative" title="Notifications" aria-label="Notifications">
            <Bell size={15} strokeWidth={2} />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
          </button>

          <button
            className="header-action-btn"
            onClick={toggleRightPanel}
            title={rightPanelOpen ? "Hide Evidence panel" : "Show Evidence panel"}
            aria-label={rightPanelOpen ? "Hide Evidence panel" : "Show Evidence panel"}
            style={{ background: rightPanelOpen ? "var(--bg-selected)" : "transparent", color: rightPanelOpen ? "var(--accent)" : "var(--text-muted)" }}
          >
            <BookOpen size={15} strokeWidth={2} />
          </button>
        </div>

        {/* Separator */}
        <div className="w-[1px] h-4 bg-[var(--border-subtle)] mx-2" />

        <button className="flex items-center justify-center w-7 h-7 rounded-full bg-[var(--bg-hover)] border border-[var(--border-default)] text-[10px] font-bold text-[var(--text-secondary)]">
          AU
        </button>
      </div>
    </header>
  );
});

// Minimal inline icons to save space
function DatabaseIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
      <path d="M3 5V19A9 3 0 0 0 21 19V5"></path>
      <path d="M3 12A9 3 0 0 0 21 12"></path>
    </svg>
  );
}

function LayersIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 2 7 12 12 22 7 12 2"></polygon>
      <polyline points="2 12 12 17 22 12"></polyline>
      <polyline points="2 17 12 22 22 17"></polyline>
    </svg>
  );
}
