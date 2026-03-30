import React from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';

const COLORS = {
  emerald: '#10b981',
  rose: '#ef4444',
  amber: '#eab308',
  sky: '#3b82f6',
  violet: '#a855f7',
  cyan: '#06b6d4',
  slate: '#64748b',
  orange: '#f97316',
};

const MetricItem = ({
  icon: Icon,
  label,
  current,
  threshold,
  status,
  color = 'emerald',
  unit = '',
}) => {
  const colorValue = typeof color === 'string' && color.startsWith('#') ? color : COLORS[color] || COLORS.slate;
  
  const statusConfig = {
    normal: { color: '#10b981', icon: 'check' },
    warning: { color: '#eab308', icon: 'alert' },
    critical: { color: '#ef4444', icon: 'alert' },
  };

  // Guard against null/undefined status
  const statusStyle = status && status.type ? statusConfig[status.type] : statusConfig.normal;
  const percent = current !== null ? Math.min(100, (current / threshold) * 100) : 0;

  // Guard against null Icon
  if (!Icon) {
    return (
      <div className="flex items-center justify-between p-4 bg-muted/30 rounded-xl border border-border">
        <div className="flex-1">
          <p className="text-sm text-muted-foreground font-medium">{label}</p>
          <p className="text-sm text-muted-foreground italic mt-1">No data available</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex items-center justify-between p-4 bg-muted/30 rounded-xl border border-border transition-colors hover:bg-muted/60"
      style={{ gap: '1rem' }}
    >
      {/* Icon */}
      <div
        className="p-2.5 rounded-lg flex-shrink-0"
        style={{ backgroundColor: `${colorValue}15` }}
      >
        <Icon size={20} style={{ color: colorValue }} />
      </div>

      {/* Label & Value */}
      <div className="flex-1 min-w-0">
        <p className="text-sm text-muted-foreground font-medium">{label}</p>
        {current !== null ? (
          <>
            <p className="text-lg font-bold text-foreground">
              {typeof current === 'number' ? current.toFixed(1) : 'N/A'} <span className="text-xs text-muted-foreground">{unit}</span>
            </p>
            {/* Progress bar */}
            <div className="h-1 bg-slate-700/50 rounded-full overflow-hidden mt-1.5">
              <div
                className="h-full transition-all duration-700"
                style={{ width: `${percent}%`, backgroundColor: colorValue, opacity: 0.85 }}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-1">Limit: {threshold}{unit}</p>
          </>
        ) : (
          <p className="text-sm text-muted-foreground italic">No data</p>
        )}
      </div>

      {/* Status Badge */}
      {current !== null && status && status.label && (
        <span
          className="text-xs px-2 py-1 rounded-full font-bold whitespace-nowrap flex items-center gap-1 flex-shrink-0"
          style={{ backgroundColor: `${statusStyle.color}15`, color: statusStyle.color }}
        >
          {statusStyle.icon === 'check' ? (
            <CheckCircle2 size={14} />
          ) : (
            <AlertTriangle size={14} />
          )}
          {status.label}
        </span>
      )}
    </div>
  );
};

export default MetricItem;
