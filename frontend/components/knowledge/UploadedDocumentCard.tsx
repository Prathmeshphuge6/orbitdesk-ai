"use client";

import { memo, useState } from "react";
import { FileText, Trash2, ChevronDown, ChevronUp, Calendar, Layers, BookOpen, AlertCircle } from "lucide-react";
import type { UploadedDocument } from "../../types/knowledge";
import { useKnowledgeStore } from "../../store/knowledgeStore";

interface UploadedDocumentCardProps {
  doc: UploadedDocument;
}

function formatFileSize(bytes: number): string {
  if (bytes > 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / 1024).toFixed(0)} KB`;
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export const UploadedDocumentCard = memo(function UploadedDocumentCard({
  doc,
}: UploadedDocumentCardProps) {
  const [expanded, setExpanded] = useState(false);
  const deleteDocument = useKnowledgeStore((s) => s.deleteDocument);

  const isIndexed = doc.status === "indexed";
  const isFailed = doc.status === "error";

  return (
    <div
      className={`rounded-xl border transition-all duration-200 bg-[var(--bg-surface)] ${
        expanded ? "border-[var(--border-strong)] shadow-sm" : "border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
      }`}
    >
      {/* Header row */}
      <div className="flex items-center gap-3 p-4">
        <div
          className={`flex items-center justify-center w-10 h-10 rounded-lg shrink-0 ${
            isFailed 
              ? "bg-[rgba(239,68,68,0.1)] text-[var(--error)]" 
              : "bg-[var(--accent-subtle)] text-[var(--accent)]"
          }`}
        >
          {isFailed ? <AlertCircle size={20} strokeWidth={2} /> : <FileText size={20} strokeWidth={2} />}
        </div>

        <div className="flex-1 min-w-0">
          <p
            className="text-[14px] font-semibold truncate text-[var(--text-primary)]"
            title={doc.filename}
          >
            {doc.filename}
          </p>
          <div className="flex items-center gap-2 mt-1 text-[11px] font-medium text-[var(--text-muted)]">
            {isIndexed ? (
              <span className="flex items-center gap-1.5 text-[var(--success)]">
                <span className="w-1.5 h-1.5 rounded-full bg-current" />
                Indexed
              </span>
            ) : isFailed ? (
              <span className="flex items-center gap-1.5 text-[var(--error)]">
                <span className="w-1.5 h-1.5 rounded-full bg-current" />
                Failed
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-[var(--warning)]">
                <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                {doc.status}
              </span>
            )}
            <span className="opacity-50">•</span>
            <span>{formatFileSize(doc.file_size)}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0 ml-2">
          <button
            onClick={() => setExpanded((p) => !p)}
            className="p-1.5 rounded-md transition-colors text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            aria-label={expanded ? "Collapse details" : "Expand details"}
          >
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          <button
            onClick={() => deleteDocument(doc.document_id)}
            className="p-1.5 rounded-md transition-colors text-[var(--text-muted)] hover:bg-[rgba(239,68,68,0.1)] hover:text-[var(--error)]"
            aria-label="Delete document"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {/* Expanded detail */}
      {expanded && (
        <div className="px-4 pb-4 pt-0 border-t border-[var(--border-subtle)] mt-2">
          <div className="grid grid-cols-3 gap-4 pt-4 mb-4">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
                <BookOpen size={12} /> Pages
              </span>
              <span className="text-[13px] font-medium text-[var(--text-primary)]">{doc.page_count}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
                <Layers size={12} /> Chunks
              </span>
              <span className="text-[13px] font-medium text-[var(--text-primary)]">{doc.chunk_count}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-[var(--text-muted)] flex items-center gap-1.5">
                <Calendar size={12} /> Uploaded
              </span>
              <span className="text-[13px] font-medium text-[var(--text-primary)]">{formatDate(doc.uploaded_at)}</span>
            </div>
          </div>
          
          <div className="rounded-lg p-3 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[11px] flex flex-col gap-2 font-mono text-[var(--text-secondary)]">
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)] font-sans font-medium">Document ID</span>
              <span className="truncate max-w-[180px]">{doc.document_id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)] font-sans font-medium">Model</span>
              <span className="truncate max-w-[180px]">{doc.embedding_model || "bge-small-en-v1.5"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-muted)] font-sans font-medium">SHA-256</span>
              <span className="truncate max-w-[180px]">{doc.sha256 ? doc.sha256 : "—"}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
