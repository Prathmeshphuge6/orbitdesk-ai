"use client";

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  progress?: number; // 0 to 100
  progressColor?: string;
}

export function MetricCard({ title, value, subtitle, progress, progressColor = "bg-[var(--brand-primary)]" }: MetricCardProps) {
  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg p-5 flex flex-col justify-between">
      <div>
        <h3 className="text-sm font-medium text-[var(--text-secondary)] mb-1">{title}</h3>
        <div className="text-2xl font-semibold text-[var(--text-primary)]">{value}</div>
      </div>
      
      {progress !== undefined && (
        <div className="mt-4">
          <div className="h-1.5 w-full bg-[var(--bg-hover)] rounded-full overflow-hidden">
            <div 
              className={`h-full ${progressColor} rounded-full`} 
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
            />
          </div>
        </div>
      )}
      
      {subtitle && (
        <p className="text-xs text-[var(--text-tertiary)] mt-3">{subtitle}</p>
      )}
    </div>
  );
}
