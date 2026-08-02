interface SourcePreviewProps {
  passage: string;
}

export function SourcePreview({ passage }: SourcePreviewProps) {
  return (
    <div className="mt-3 p-3 bg-[var(--bg-primary)] rounded-md border border-[var(--border-subtle)] text-sm text-[var(--text-secondary)] whitespace-pre-wrap max-h-60 overflow-y-auto">
      {passage}
    </div>
  );
}
