import { FileSearch } from "lucide-react";

export function EmptyExplainability() {
  return (
    <div className="flex flex-col items-center justify-center h-48 text-center p-6 border border-dashed border-[var(--border-subtle)] rounded-lg bg-[var(--bg-primary)] mt-6">
      <FileSearch size={32} className="text-[var(--text-tertiary)] mb-3" />
      <h3 className="text-sm font-medium text-[var(--text-primary)]">No verification data</h3>
      <p className="text-sm text-[var(--text-secondary)] mt-1 max-w-[200px]">
        The active response did not return any citations from the backend.
      </p>
    </div>
  );
}
