import React from 'react';
import { cn } from '@/lib/utils';

const CardContainer = ({
  children,
  title,
  subtitle,
  icon: Icon,
  action,
  containerClassName,
  headerClassName,
  minHeight,
}) => {
  return (
    <div
      className={cn(
        'bg-card p-6 rounded-2xl border border-border shadow-xl flex flex-col',
        containerClassName
      )}
      style={minHeight ? { minHeight } : undefined}
    >
      {/* Header */}
      {(title || action) && (
        <div className={cn('flex justify-between items-center mb-6', headerClassName)}>
          <div className="flex items-center gap-3 min-w-0">
            {Icon && <Icon className="shrink-0 text-muted-foreground" size={20} />}
            <div className="min-w-0">
              {title && (
                <h3 className="text-lg font-bold text-foreground uppercase tracking-wider text-slate-400 truncate">
                  {title}
                </h3>
              )}
              {subtitle && (
                <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
              )}
            </div>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}

      {/* Content */}
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
};

export default CardContainer;
