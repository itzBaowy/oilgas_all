import React from "react";
import { cn } from "@/lib/utils";

/**
 * Shared StatCard for dashboard/summary metrics.
 *
 * Variants:
 * - default: richer card with hover and optional sub text (Admin dashboard style)
 * - compact: tighter card layout (Engineer dashboard style)
 */
const StatCard = ({
  title,
  value,
  icon,
  sub,
  status,
  statusClassName,
  trend,
  variant = "default",
  containerClassName,
  iconContainerClassName,
  titleClassName,
  valueClassName,
  trendClassName,
  statusBadgeClassName,
  iconProps,
}) => {
  const isCompact = variant === "compact";

  const containerBase = isCompact
    ? "bg-card p-5 rounded-2xl border border-border"
    : "bg-card p-4 sm:p-5 md:p-6 rounded-2xl border border-border transition-colors duration-300 hover:bg-muted/40 cursor-default shadow-lg flex flex-col justify-between h-full";

  const titleBase = isCompact
    ? "text-xs text-muted-foreground font-medium uppercase tracking-wider"
    : "text-[9px] sm:text-[10px] font-black uppercase tracking-widest text-muted-foreground";

  const valueBase = isCompact
    ? "text-2xl sm:text-2xl font-black text-foreground mt-1"
    : "text-2xl sm:text-3xl font-black tracking-tighter";

  const iconWrapperBase = isCompact
    ? "p-1.5 sm:p-2 bg-muted rounded-lg text-muted-foreground"
    : "p-2 sm:p-3 rounded-xl bg-muted";

  const renderedIcon = React.isValidElement(icon)
    ? React.cloneElement(icon, iconProps || {})
    : icon;

  return (
    <div className={cn(containerBase, containerClassName)}>
      <div className="flex justify-between items-start mb-4">
        {isCompact ? (
          <div className={cn(iconWrapperBase, iconContainerClassName)}>{renderedIcon}</div>
        ) : (
          <span className={cn(titleBase, titleClassName)}>{title}</span>
        )}

        {status && (
          <span
            className={cn(
              "text-[10px] font-bold px-2 py-1 bg-muted rounded-full",
              statusClassName,
              statusBadgeClassName
            )}
          >
            {status}
          </span>
        )}

        {trend && (
          <span
            className={cn(
              isCompact
                ? "text-[10px] font-bold px-2 py-1 bg-blue-500/10 text-blue-500 rounded-full"
                : "text-emerald-500 text-xs font-black px-2 py-0.5 bg-emerald-500/10 rounded-full",
              trendClassName
            )}
          >
            {trend}
          </span>
        )}

        {!isCompact && icon && (
          <div className={cn(iconWrapperBase, iconContainerClassName)}>{renderedIcon}</div>
        )}
      </div>

      {isCompact ? (
        <>
          <p className={cn(titleBase, titleClassName)}>{title}</p>
          <h2 className={cn(valueBase, valueClassName)}>{value}</h2>
        </>
      ) : (
        <div>
          <div className="flex items-baseline gap-2">
            <h2 className={cn(valueBase, valueClassName)}>{value}</h2>
          </div>
          {sub && (
            <p className="text-[11px] text-muted-foreground mt-2 font-bold italic opacity-80">
              {sub}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default StatCard;
