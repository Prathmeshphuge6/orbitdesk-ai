"use client";

import { memo } from "react";
import {
  Bot, MessageSquare, Database, FileText, BarChart3,
  Activity, Settings, CircleDot, Shield, User
} from "lucide-react";
import { useUIStore } from "../../store/uiStore";
import { useSystem } from "../../hooks/useSystem";
import type { PanelType } from "../../types/ui";

const NAV_ITEMS = [
  { id: "chat",       label: "Chat",          icon: MessageSquare },
  { id: "knowledge",  label: "Knowledge Base", icon: Database },
  { id: "documents",  label: "Documents",      icon: FileText },
  { id: "evaluation", label: "Evaluation",     icon: BarChart3 },
] as const;

export const AppSidebar = memo(function AppSidebar() {
  const selectedPanel = useUIStore((s) => s.selectedPanel);
  const setSelectedPanel = useUIStore((s) => s.setSelectedPanel);
  const { currentModel, backendHealth } = useSystem();

  return (
    <aside className="sidebar" role="navigation" aria-label="Main navigation">
      {/* Logo */}
      <div className="sidebar__logo">
        <div className="sidebar__logo-icon" aria-hidden="true">
          <Bot size={15} color="#fff" strokeWidth={2} />
        </div>
        <span className="sidebar__logo-text">OrbitDesk AI</span>
      </div>

      {/* Workspace */}
      <div className="sidebar__workspace">
        <div
          className="sidebar__workspace-dot"
          style={{ background: backendHealth === "healthy" ? "var(--success)" : "var(--warning)" }}
          aria-hidden="true"
        />
        <span className="sidebar__workspace-name">Enterprise Workspace</span>
      </div>

      {/* Navigation */}
      <nav className="sidebar__nav">
        <p className="sidebar__section-label">Workspace</p>
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`sidebar__nav-item ${selectedPanel === id ? "sidebar__nav-item--active" : ""}`}
            onClick={() => setSelectedPanel(id as PanelType)}
            aria-current={selectedPanel === id ? "page" : undefined}
          >
            <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
            {label}
          </button>
        ))}

        <p className="sidebar__section-label" style={{ marginTop: 12 }}>System</p>
        <button
          className={`sidebar__nav-item ${selectedPanel === "analytics" ? "sidebar__nav-item--active" : ""}`}
          onClick={() => setSelectedPanel("analytics" as PanelType)}
        >
          <Activity size={16} strokeWidth={1.75} aria-hidden="true" />
          Analytics
        </button>
        <button
          className={`sidebar__nav-item ${selectedPanel === "settings" ? "sidebar__nav-item--active" : ""}`}
          onClick={() => setSelectedPanel("settings" as PanelType)}
        >
          <Settings size={16} strokeWidth={1.75} aria-hidden="true" />
          Settings
        </button>
        
        <p className="sidebar__section-label" style={{ marginTop: 12 }}>Admin</p>
        <button
          className={`sidebar__nav-item ${selectedPanel === "admin" ? "sidebar__nav-item--active" : ""}`}
          onClick={() => setSelectedPanel("admin" as PanelType)}
        >
          <Shield size={16} strokeWidth={1.75} aria-hidden="true" />
          Administration
        </button>
      </nav>

      {/* Footer */}
      <div className="sidebar__footer">
        <div className="flex items-center gap-2 px-1 mb-2">
          <div className="w-6 h-6 rounded-full bg-[var(--bg-hover)] border border-[var(--border-subtle)] flex items-center justify-center flex-shrink-0">
            <User size={12} className="text-[var(--text-secondary)]" />
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[12px] font-semibold text-[var(--text-primary)] leading-tight truncate">Admin User</span>
            <span className="text-[10px] text-[var(--text-muted)] truncate">admin@orbitdesk.ai</span>
          </div>
        </div>
        <div className="sidebar__status-row">
          <CircleDot
            size={10}
            style={{ color: backendHealth === "healthy" ? "var(--success)" : "var(--warning)", flexShrink: 0 }}
            aria-hidden="true"
          />
          <span className="sidebar__status-label">Status</span>
          <span className="sidebar__status-value">
            {backendHealth === "healthy" ? "Operational" : backendHealth === "unknown" ? "Checking..." : "Degraded"}
          </span>
        </div>
        <div className="sidebar__status-row">
          <Bot size={10} style={{ color: "var(--text-muted)", flexShrink: 0 }} aria-hidden="true" />
          <span className="sidebar__status-label">Model</span>
          <span className="sidebar__status-value">{currentModel || "—"}</span>
        </div>
      </div>
    </aside>
  );
});
