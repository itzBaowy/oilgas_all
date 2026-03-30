import React from 'react';
import { cn } from '@/lib/utils';
import { Gauge } from 'lucide-react';

const COLORS = {
  cyan: '#06b6d4',
  orange: '#f97316',
  rose: '#ef4444',
};

const ThresholdCard = ({
  pressureThreshold,
  temperatureThreshold,
  containerClassName,
}) => {
  if (pressureThreshold === undefined || pressureThreshold === null || 
      temperatureThreshold === undefined || temperatureThreshold === null) {
    return (
      <div className={cn(
        'bg-card p-6 rounded-2xl border border-border shadow-lg hover:shadow-xl transition-shadow h-full',
        containerClassName
      )}>
        <p className="text-muted-foreground text-sm italic">Configuration not loaded</p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'bg-card p-6 rounded-2xl border border-border shadow-lg hover:shadow-xl transition-shadow h-full flex flex-col',
        containerClassName
      )}
    >
      {/* Header */}
      <h3 className="text-muted-foreground uppercase tracking-widest font-semibold text-xs mb-6 flex items-center gap-2">
        <Gauge size={16} className="shrink-0" />
        System Thresholds
      </h3>

      {/* Threshold values */}
      <div className="space-y-3">
        <div className="flex items-center justify-between p-3 bg-muted/40 rounded-lg border border-border/50">
          <span className="flex items-center text-muted-foreground text-xs gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS.cyan }} />
            <span className="font-medium">Pressure</span>
          </span>
          <span className="font-bold text-foreground">{pressureThreshold} psi</span>
        </div>

        <div className="flex items-center justify-between p-3 bg-muted/40 rounded-lg border border-border/50">
          <span className="flex items-center text-muted-foreground text-xs gap-2">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS.rose }} />
            <span className="font-medium">Temperature</span>
          </span>
          <span className="font-bold text-foreground">{temperatureThreshold}°C</span>
        </div>
      </div>
    </div>
  );
};

export default ThresholdCard;