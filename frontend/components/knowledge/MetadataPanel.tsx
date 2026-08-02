import { memo } from "react";
import type { KnowledgeChunk } from "../../types/knowledge";
import { Tag } from "lucide-react";

interface MetadataPanelProps {
  chunk: KnowledgeChunk;
}

export const MetadataPanel = memo(function MetadataPanel({ chunk }: MetadataPanelProps) {
  return (
    <div className="flex flex-col gap-2 mt-3 p-3 bg-[var(--bg-surface)] rounded-md border border-[var(--border-subtle)]">
      <div className="flex flex-col gap-1">
        <span className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">Section</span>
        <span className="text-sm text-[var(--text-primary)]">
          {chunk.sectionTitle || "Not Available"}
        </span>
      </div>
      
      <div className="flex flex-col gap-1 mt-2">
        <span className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-wider">Tags</span>
        <div className="flex flex-wrap gap-1 mt-1">
          {chunk.tags && chunk.tags.length > 0 ? (
            chunk.tags.map((tag) => (
              <span key={tag} className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--bg-hover)] text-[var(--text-secondary)] text-xs">
                <Tag className="w-3 h-3" />
                {tag}
              </span>
            ))
          ) : (
            <span className="text-sm text-[var(--text-secondary)] italic">Not Available</span>
          )}
        </div>
      </div>
    </div>
  );
});
