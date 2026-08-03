"use client";

import { memo } from "react";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import type { UploadPhase } from "../../../types/knowledge";

interface UploadProgressProps {
  phase: UploadPhase;
  progress: number;
  filename: string;
  errorMessage: string;
}

const PHASE_LABELS: Record<UploadPhase, string> = {
  idle: "",
  uploading: "Uploading...",
  extracting: "Extracting text...",
  chunking: "Chunking document...",
  embedding: "Generating embeddings...",
  updating_index: "Updating index...",
  completed: "Document indexed successfully",
  error: "",
};

export const UploadProgress = memo(function UploadProgress({
  phase,
  progress,
  filename,
  errorMessage,
}: UploadProgressProps) {
  if (phase === "idle") return null;

  const isCompleted = phase === "completed";
  const isError = phase === "error";
  const label = PHASE_LABELS[phase];

  return (
    <div
      className="flex flex-col gap-1.5 px-3 py-2 rounded-md border text-xs"
      style={{
        background: isError
          ? "rgba(220,38,38,0.07)"
          : isCompleted
          ? "rgba(5,150,105,0.07)"
          : "var(--bg-hover)",
        borderColor: isError
          ? "rgba(220,38,38,0.25)"
          : isCompleted
          ? "rgba(5,150,105,0.25)"
          : "var(--border-subtle)",
      }}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-2">
        {isCompleted ? (
          <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
        ) : isError ? (
          <AlertCircle size={13} className="text-red-500 shrink-0" />
        ) : (
          <Loader2 size={13} className="animate-spin shrink-0" style={{ color: "var(--color-info)" }} />
        )}

        <span
          className="font-medium truncate max-w-[200px]"
          style={{ color: isError ? "#dc2626" : isCompleted ? "#059669" : "var(--text-primary)" }}
        >
          {isError ? errorMessage : isCompleted ? `✓ ${label}` : label}
        </span>

        {!isError && !isCompleted && (
          <span className="ml-auto shrink-0" style={{ color: "var(--text-muted)" }}>
            {filename}
          </span>
        )}
      </div>

      {!isError && !isCompleted && (
        <div
          className="w-full h-1 rounded-full overflow-hidden"
          style={{ background: "var(--border-subtle)" }}
        >
          <div
            className="h-full rounded-full transition-all duration-700 ease-out"
            style={{
              width: `${progress}%`,
              background: "var(--color-info)",
            }}
          />
        </div>
      )}
    </div>
  );
});
