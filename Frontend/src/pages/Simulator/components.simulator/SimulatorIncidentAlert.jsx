import React from 'react';
import { AlertTriangle, X, ExternalLink } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '@/store/UserStore';

const SEVERITY_CLASSES = {
  FATAL:    { wrapper: 'border-red-600 bg-red-950/50',    text: 'text-red-300',    badge: 'bg-red-600 text-white' },
  CRITICAL: { wrapper: 'border-amber-500 bg-amber-950/40', text: 'text-amber-300',  badge: 'bg-amber-500 text-slate-900' },
  WARNING:  { wrapper: 'border-yellow-500 bg-yellow-950/30', text: 'text-yellow-300', badge: 'bg-yellow-500 text-slate-900' },
};

const TYPE_LABELS = {
  PRESSURE_ANOMALY:    '📊 Pressure Anomaly',
  TEMPERATURE_ANOMALY: '🌡️ Temperature Anomaly',
  EQUIPMENT_FAILURE:   '⚙️ Equipment Failure',
  LEAKAGE:             '💧 Leakage',
  SENSOR_MALFUNCTION:  '📡 Sensor Malfunction',
};

const SimulatorIncidentAlert = ({ incidents = [], triggeredBy = 'Simulator', onDismiss }) => {
  const navigate = useNavigate();
  const user = useUserStore((s) => s.user);
  const role = user?.role?.toLowerCase() || 'supervisor';

  if (!incidents.length) return null;

  const maxSeverity = incidents.reduce((acc, inc) => {
    const order = { FATAL: 3, CRITICAL: 2, WARNING: 1 };
    return (order[inc.severity] || 0) > (order[acc] || 0) ? inc.severity : acc;
  }, 'WARNING');

  const sc = SEVERITY_CLASSES[maxSeverity] || SEVERITY_CLASSES.WARNING;

  return (
    <div className={`relative mt-4 p-5 rounded-xl border-2 animate-pulse ${sc.wrapper}`}>
      {/* Dismiss */}
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="absolute top-3 right-3 p-1 rounded-md text-slate-400 hover:text-slate-100 hover:bg-white/10 transition-colors"
        >
          <X size={16} />
        </button>
      )}

      {/* Header */}
      <div className="flex items-start gap-3 mb-4">
        <AlertTriangle size={20} className={`shrink-0 mt-0.5 ${sc.text}`} />
        <div>
          <p className={`text-sm font-bold ${sc.text}`}>
            🚨 {incidents.length} Incident{incidents.length > 1 ? 's' : ''} Created
          </p>
          <p className="text-xs text-slate-400 mt-0.5">
            Triggered by {triggeredBy} — sensor readings exceeded Admin-configured thresholds
          </p>
        </div>
      </div>

      {/* Incident list */}
      <div className="flex flex-col gap-2 mb-4">
        {incidents.map((inc, idx) => {
          const s = SEVERITY_CLASSES[inc.severity] || SEVERITY_CLASSES.WARNING;
          return (
            <div
              key={inc.id || idx}
              className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-black/30 border border-white/10"
            >
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-200 truncate">
                  {inc.incidentId} — {TYPE_LABELS[inc.type] || inc.type}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {inc.instrumentName} ({inc.instrumentId})
                </p>
              </div>
              <span className={`ml-3 shrink-0 text-xs font-bold px-2 py-0.5 rounded ${s.badge}`}>
                {inc.severity}
              </span>
            </div>
          );
        })}
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => navigate(`/${role}/realtime-alerts`)}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold
            bg-white/10 border border-white/20 text-slate-200
            hover:bg-white/20 transition-colors`}
        >
          <ExternalLink size={13} /> View Real-time Alerts
        </button>
        <button
          onClick={() => navigate(`/${role}/action-approval`)}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold
            bg-transparent border ${sc.wrapper.includes('red') ? 'border-red-500 text-red-300' : 'border-amber-500 text-amber-300'}
            hover:bg-white/10 transition-colors`}
        >
          <ExternalLink size={13} /> Action Approval
        </button>
      </div>
    </div>
  );
};

export default SimulatorIncidentAlert;
