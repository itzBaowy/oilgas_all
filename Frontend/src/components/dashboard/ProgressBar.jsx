import React from 'react';
import { cn } from '@/lib/utils';
const colorMap = {
  emerald: '#10b981',
  rose: '#ef4444',
  amber: '#eab308',
  sky: '#3b82f6',
  violet: '#a855f7',
  cyan: '#06b6d4',
  slate: '#64748b',
  orange: '#f97316',
};

const ProgressBar = ({
  label,
  value = 0,
  color = 'emerald',
  showLabel = true,
  showPercentage = true,
  height = 'h-2',
  className,
}) => {
  const colorValue = color.startsWith('#') ? color : colorMap[color] || colorMap.emerald;
  const clampedValue = Math.min(100, Math.max(0, value));

  return (
    <div className={cn('w-full', className)}>
      <div className="flex items-center justify-between min-w-0 mb-1.5 gap-2">
        {label && showLabel && (
          <span className="text-sm text-muted-foreground font-medium truncate">{label}</span>
        )}
        {showPercentage && (
          <span className="text-xs font-bold text-foreground shrink-0">
            {Math.round(clampedValue)}%
          </span>
        )}
      </div>
      <div className={cn('w-full bg-slate-700/50 rounded-full overflow-hidden', height)}>
        <div
          className="h-full transition-all duration-700 rounded-full"
          style={{
            width: `${clampedValue}%`,
            backgroundColor: colorValue,
            opacity: 0.85,
          }}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
