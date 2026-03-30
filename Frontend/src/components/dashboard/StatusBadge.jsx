import React from 'react';
import { cn } from '@/lib/utils';
const statusTypeMap = {
  normal: {
    backgroundColor: '#10b981',
    textColor: '#ffffff',
  },
  warning: {
    backgroundColor: '#eab308',
    textColor: '#000000',
  },
  critical: {
    backgroundColor: '#ef4444',
    textColor: '#ffffff',
  },
  info: {
    backgroundColor: '#3b82f6',
    textColor: '#ffffff',
  },
  success: {
    backgroundColor: '#10b981',
    textColor: '#ffffff',
  },
};

const StatusBadge = ({
  label,
  type = 'normal',
  icon: Icon,
  size = 'md',
  className,
}) => {
  const styles = statusTypeMap[type] || statusTypeMap.normal;
  const sizeClass = {
    sm: 'text-[10px] px-2 py-1',
    md: 'text-xs px-2.5 py-1.5',
    lg: 'text-sm px-3 py-2',
  }[size] || 'text-xs px-2.5 py-1.5';

  return (
    <span
      className={cn(
        'rounded-full font-bold uppercase whitespace-nowrap inline-flex items-center gap-1.5',
        sizeClass,
        className
      )}
      style={{
        backgroundColor: `${styles.backgroundColor}15`,
        color: styles.backgroundColor,
      }}
    >
      {Icon && <Icon size={14} />}
      {label}
    </span>
  );
};

export default StatusBadge;
