"use client";

import { memo, useEffect, useRef, useState } from "react";
import { useKnowledgeStore } from "../../store/knowledgeStore";
import { Database, Upload, Search, Filter, MoreHorizontal, FileText, Trash2, RefreshCw } from "lucide-react";

export const KnowledgeExplorer = memo(function KnowledgeExplorer() {
  const documents = useKnowledgeStore((s) => s.documents);
  const fetchDocuments = useKnowledgeStore((s) => s.fetchDocuments);
  const uploadDocument = useKnowledgeStore((s) => s.uploadDocument);
  const uploadPhase = useKnowledgeStore((s) => s.uploadPhase);
  const deleteDocument = useKnowledgeStore((s) => s.deleteDocument);

  const [searchQuery, setSearchQuery] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const handleUploadClick = () => fileInputRef.current?.click();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    try { await uploadDocument(file); } catch {}
  };

  const activeDocuments = documents.filter((d) => d.status !== "deleted");
  const filteredDocuments = activeDocuments.filter(d => d.filename.toLowerCase().includes(searchQuery.toLowerCase()));

  const formatFileSize = (bytes: number): string => {
    if (bytes > 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${(bytes / 1024).toFixed(0)} KB`;
  };

  const formatDate = (iso: string): string => {
    try {
      return new Date(iso).toLocaleDateString(undefined, {
        month: "short", day: "numeric", year: "numeric",
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="flex flex-col h-full w-full max-w-6xl mx-auto p-6 md:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-[var(--accent-subtle)] text-[var(--accent)] border border-[var(--accent-border)]">
            <Database size={18} strokeWidth={2} />
          </div>
          <div>
            <h2 className="text-[20px] font-bold text-[var(--text-primary)] tracking-tight">Knowledge Base</h2>
            <p className="text-[13px] text-[var(--text-secondary)] font-medium">Manage enterprise RAG documents</p>
          </div>
        </div>

        <button
          onClick={handleUploadClick}
          disabled={uploadPhase !== "idle"}
          title="Upload PDF to knowledge base"
          aria-label="Upload PDF to knowledge base"
          className="header-action-btn header-action-btn--accent h-9"
        >
          <Upload size={14} strokeWidth={2.5} />
          Upload PDF
        </button>
      </div>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        className="hidden"
        onChange={handleFileChange}
        aria-hidden="true"
      />

      {/* Controls Bar */}
      <div className="flex items-center justify-between mb-4">
        <div className="relative w-full max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" strokeWidth={2} />
          <input 
            type="text" 
            placeholder="Search documents..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg pl-9 pr-3 py-2 text-[13px] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)] transition-all"
          />
        </div>
        <button className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-default)] transition-colors">
          <Filter size={14} />
          Filter
        </button>
      </div>

      {/* Table */}
      <div className="flex-1 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl overflow-hidden flex flex-col shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
                <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] w-1/3">Filename</th>
                <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Size</th>
                <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Pages</th>
                <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Upload Date</th>
                <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">Status</th>
                <th className="py-3 px-4 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDocuments.length > 0 ? (
                filteredDocuments.map((doc) => (
                  <tr key={doc.document_id} className="border-b border-[var(--border-subtle)] hover:bg-[var(--bg-hover)] transition-colors group">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded bg-[var(--accent-subtle)] text-[var(--accent)] shrink-0">
                          <FileText size={14} strokeWidth={2.5} />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <span className="text-[13px] font-semibold text-[var(--text-primary)] truncate">{doc.filename}</span>
                          <span className="text-[11px] text-[var(--text-muted)] truncate font-mono">{doc.document_id}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-[13px] text-[var(--text-secondary)] font-medium">
                      {formatFileSize(doc.file_size)}
                    </td>
                    <td className="py-3 px-4 text-[13px] text-[var(--text-secondary)] font-medium">
                      {doc.page_count}
                    </td>
                    <td className="py-3 px-4 text-[13px] text-[var(--text-secondary)] font-medium">
                      {formatDate(doc.uploaded_at)}
                    </td>
                    <td className="py-3 px-4">
                      {doc.status === "indexed" ? (
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-[var(--success-bg)] border border-[rgba(34,197,94,0.2)] text-[var(--success)] text-[11px] font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          Indexed
                        </span>
                      ) : doc.status === "error" ? (
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-[var(--error-bg)] border border-[rgba(239,68,68,0.2)] text-[var(--error)] text-[11px] font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-current" />
                          Failed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-[var(--warning-bg)] border border-[rgba(245,158,11,0.2)] text-[var(--warning)] text-[11px] font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                          {doc.status}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-1.5 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors" title="Re-index">
                          <RefreshCw size={14} />
                        </button>
                        <button 
                          onClick={() => deleteDocument(doc.document_id)}
                          className="p-1.5 rounded text-[var(--text-muted)] hover:text-[var(--error)] hover:bg-[var(--error-bg)] transition-colors" 
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                        <button className="p-1.5 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors" title="More actions">
                          <MoreHorizontal size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[var(--text-muted)]">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Database size={24} className="opacity-50 mb-2" />
                      <p className="text-[13px] font-medium">No documents found.</p>
                      <p className="text-[12px]">Upload a PDF to get started.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
});
