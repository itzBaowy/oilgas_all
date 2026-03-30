import React from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
const ListItem = ({
  icon: Icon,
  title,
  subtitle,
  details = [],
  status,
  badge,
  onClick,
  iconColor = 'bg-amber-500/10 text-amber-500',
  hoverColor = 'hover:text-amber-500',
  className,
}) => {
  const statusStyles = typeof status === 'object' ? status : null;
  const badgeStyles = typeof badge === 'object' ? badge : null;

  // Guard against null Icon
  if (!Icon) {
    return (
      <div className={cn(
        'flex items-center justify-between p-4 bg-muted/30 rounded-xl border border-border',
        'transition-colors hover:bg-muted/60 cursor-pointer group',
        className
      )}>
        <div className="flex-1">
          <p className="text-sm font-bold text-foreground">{title}</p>
          {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      className={cn(
        'flex items-center justify-between p-4 bg-muted/30 rounded-xl border border-border',
        'transition-colors hover:bg-muted/60 cursor-pointer group',
        className
      )}
    >
      {/* Icon */}
      <div className={cn('p-2.5 rounded-lg text-amber-500 flex-shrink-0', iconColor)}>
        <Icon size={20} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 mx-4">
        <div className="flex items-center gap-2">
          <p className="text-sm font-bold group-hover:text-amber-500 transition-colors truncate">
            {title}
          </p>
          {badgeStyles && (
            <span
              className="text-[10px] px-2 py-1 rounded font-bold uppercase whitespace-nowrap"
              style={{
                backgroundColor: badgeStyles.backgroundColor,
                color: badgeStyles.textColor,
              }}
            >
              {badgeStyles.label}
            </span>
          )}
        </div>

        {subtitle && (
          <p className="text-[10px] text-muted-foreground tracking-tighter uppercase font-medium mt-0.5">
            {subtitle}
          </p>
        )}

        {Array.isArray(details) && details.length > 0 && (
          <div className="flex items-center gap-2 mt-1">
            {details.map((detail, idx) => (
              <span
                key={idx}
                className="text-[10px] text-muted-foreground font-medium"
              >
                {detail.label}: <span className="text-foreground font-bold">{detail.value}</span>
                {idx < details.length - 1 && <span className="mx-1">•</span>}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Status & Arrow */}
      <div className="flex items-center gap-3 flex-shrink-0">
        {statusStyles && (
          <span
            className="text-[10px] px-2 py-1 rounded-full font-bold uppercase whitespace-nowrap"
            style={{
              backgroundColor: statusStyles.backgroundColor,
              color: statusStyles.textColor,
            }}
          >
            {statusStyles.label}
          </span>
        )}
        <ChevronRight
          size={16}
          className={cn('text-muted-foreground group-hover:translate-x-0.5 transition-all', hoverColor)}
        />
      </div>
    </div>
  );
};

export default ListItem;
