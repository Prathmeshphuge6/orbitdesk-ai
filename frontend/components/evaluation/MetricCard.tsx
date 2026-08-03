"use client";

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  progress?: number; // 0 to 100
  progressColor?: string;
}

export function MetricCard({ title, value, subtitle, progress, progressColor = "bg-[var(--accent)]" }: MetricCardProps) {
  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl p-5 flex flex-col justify-between hover:border-[var(--border-strong)] transition-colors">
      <div>
        <h3 className="text-[13px] font-semibold text-[var(--text-muted)] mb-1 uppercase tracking-wider">{title}</h3>
        <div className="text-[24px] font-bold text-[var(--text-primary)] leading-tight mt-1">{value}</div>
      </div>
      
      {progress !== undefined && (
        <div className="mt-4">
          <div className="h-1.5 w-full bg-[var(--bg-elevated)] rounded-full overflow-hidden">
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
        <p className="text-[12px] text-[var(--text-secondary)] font-medium mt-3">{subtitle}</p>
      )}
    </div>
  );
}
