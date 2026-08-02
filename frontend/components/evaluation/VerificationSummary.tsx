"use client";

import { Clock, Server, Cpu, Database } from "lucide-react";

interface VerificationSummaryProps {
  lastUpdated: string;
  backendHealth: string;
  currentModel: string;
  embeddingModel: string;
}

export function VerificationSummary({ lastUpdated, backendHealth, currentModel, embeddingModel }: VerificationSummaryProps) {
  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg p-5 mb-6">
      <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Verification Info</h3>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-[var(--bg-hover)] rounded-md text-[var(--text-secondary)]">
            <Clock size={16} />
          </div>
          <div>
            <p className="text-xs text-[var(--text-tertiary)]">Last Evaluated</p>
            <p className="text-sm font-medium text-[var(--text-primary)]">{lastUpdated}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-2 bg-[var(--bg-hover)] rounded-md text-[var(--text-secondary)]">
            <Server size={16} />
          </div>
          <div>
            <p className="text-xs text-[var(--text-tertiary)]">Backend Status</p>
            <p className="text-sm font-medium text-[var(--text-primary)] capitalize">{backendHealth}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-2 bg-[var(--bg-hover)] rounded-md text-[var(--text-secondary)]">
            <Cpu size={16} />
          </div>
          <div>
            <p className="text-xs text-[var(--text-tertiary)]">Model</p>
            <p className="text-sm font-medium text-[var(--text-primary)] truncate" title={currentModel}>{currentModel}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="p-2 bg-[var(--bg-hover)] rounded-md text-[var(--text-secondary)]">
            <Database size={16} />
          </div>
          <div>
            <p className="text-xs text-[var(--text-tertiary)]">Embedding Model</p>
            <p className="text-sm font-medium text-[var(--text-primary)] truncate" title={embeddingModel}>{embeddingModel}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
