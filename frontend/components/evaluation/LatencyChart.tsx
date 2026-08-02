"use client";

interface LatencyChartProps {
  averageLatency: number; // in milliseconds
}

export function LatencyChart({ averageLatency }: LatencyChartProps) {
  // Simple visual representation of latency against a 2000ms threshold
  const maxThreshold = 2000;
  const percentage = Math.min(100, Math.max(0, (averageLatency / maxThreshold) * 100));
  
  // Color code based on latency
  let color = "bg-emerald-500";
  if (averageLatency > 500) color = "bg-amber-500";
  if (averageLatency > 1500) color = "bg-rose-500";

  return (
    <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg p-5">
      <h3 className="text-sm font-medium text-[var(--text-secondary)] mb-4">Average Latency</h3>
      <div className="flex items-end gap-2 mb-2">
        <span className="text-3xl font-semibold text-[var(--text-primary)]">{averageLatency}</span>
        <span className="text-sm font-medium text-[var(--text-tertiary)] mb-1">ms</span>
      </div>
      
      <div className="relative h-2 w-full bg-[var(--bg-hover)] rounded-full overflow-hidden mt-4">
        <div 
          className={`absolute top-0 left-0 h-full ${color} rounded-full transition-all duration-500`}
          style={{ width: `${percentage}%` }}
          role="progressbar"
          aria-valuenow={averageLatency}
          aria-valuemin={0}
          aria-valuemax={maxThreshold}
          aria-label="Average response latency"
        />
      </div>
      
      <div className="flex justify-between text-xs text-[var(--text-tertiary)] mt-2">
        <span>0ms</span>
        <span>Target: &lt;500ms</span>
        <span>2000ms+</span>
      </div>
    </div>
  );
}
