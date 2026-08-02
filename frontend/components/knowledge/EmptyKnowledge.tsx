import { memo } from "react";
import { FileQuestion } from "lucide-react";

export const EmptyKnowledge = memo(function EmptyKnowledge() {
  return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center text-muted">
      <FileQuestion className="w-12 h-12 mb-4 opacity-50" />
      <p className="text-sm">No supporting documents were retrieved.</p>
    </div>
  );
});
