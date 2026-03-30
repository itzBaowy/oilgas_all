export const DASHBOARD_COLORS = {
  emerald: '#10b981',
  rose: '#ef4444',
  amber: '#eab308',
  sky: '#3b82f6',
  violet: '#a855f7',
  cyan: '#06b6d4',
  slate: '#64748b',
  orange: '#f97316',
};

export const STATUS_MAP = {
  active: { type: 'success', label: 'Active' },
  inactive: { type: 'critical', label: 'Inactive' },
  maintenance: { type: 'warning', label: 'Maintenance' },
  pending: { type: 'info', label: 'Pending' },
};

export const ICON_COLORS = {
  incident: { bg: 'bg-red-500/10', text: 'text-red-500' },
  instrument: { bg: 'bg-amber-500/10', text: 'text-amber-500' },
  warehouse: { bg: 'bg-cyan-500/10', text: 'text-cyan-400' },
  equipment: { bg: 'bg-emerald-500/10', text: 'text-emerald-400' },
  user: { bg: 'bg-blue-500/10', text: 'text-blue-400' },
  alert: { bg: 'bg-orange-500/10', text: 'text-orange-400' },
};
