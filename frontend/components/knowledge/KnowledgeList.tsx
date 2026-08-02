import { memo } from "react";
import type { KnowledgeChunk } from "../../types/knowledge";
import { KnowledgeCard } from "./KnowledgeCard";

interface KnowledgeListProps {
  chunks: KnowledgeChunk[];
  expandedChunkId: string | null;
  onToggleChunk: (id: string) => void;
}

export const KnowledgeList = memo(function KnowledgeList({ 
  chunks, 
  expandedChunkId, 
  onToggleChunk 
}: KnowledgeListProps) {
  return (
    <div className="flex flex-col gap-3 p-4 overflow-y-auto min-h-0 flex-1">
      {chunks.map((chunk, index) => (
        <KnowledgeCard 
          key={chunk.id}
          chunk={chunk}
          index={index}
          isExpanded={expandedChunkId === chunk.id}
          onToggle={onToggleChunk}
        />
      ))}
    </div>
  );
});
