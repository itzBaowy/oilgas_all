import React from 'react';

const InstrumentDisplay = ({
  instrumentData = {
    instrumentId: 'INST-001',
    name: 'Oil Storage Tank A',
    currentVolume: 0,
    maxCapacity: 10000,
    oilType: 'Crude Oil - Brent',
    status: 'IDLE',
    lastUpdated: '--',
  },
}) => {
  const fill = Math.min(100, Math.max(0, (instrumentData.currentVolume / instrumentData.maxCapacity) * 100));
  const isAlert = instrumentData.status !== 'IDLE' && instrumentData.status !== 'Active';

  return (
    <div className="mt-6 pt-6 border-t border-slate-700">
      <p className="text-sm font-medium text-blue-400 uppercase tracking-wide mb-3">📊 Connected Instrument</p>

      <div className="p-4 rounded-xl border-2 border-blue-500 bg-gradient-to-br from-slate-800 to-slate-900">
        {/* Name + Status */}
        <div className="flex items-start justify-between mb-3">
          <div>
            <p className="text-base font-semibold text-slate-100">{instrumentData.name}</p>
            <p className="text-xs text-slate-400 mt-0.5">ID: {instrumentData.instrumentId}</p>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${
            isAlert
              ? 'bg-red-900/40 text-red-400 border-red-500 animate-pulse'
              : 'bg-emerald-900/40 text-emerald-400 border-emerald-500'
          }`}>
            {instrumentData.status}
          </span>
        </div>

        {/* Stats grid */}
        <div className="space-y-2 mt-3">
          {[
            { label: 'Current Volume', value: `${(instrumentData.currentVolume || 0).toLocaleString()} L` },
            { label: 'Capacity',       value: `${(instrumentData.maxCapacity || 10000).toLocaleString()} L` },
            { label: 'Fill Level',     value: `${fill.toFixed(1)}%`, highlight: true },
            { label: 'Oil Type',       value: instrumentData.oilType },
          ].map(({ label, value, highlight }) => (
            <div key={label} className="flex items-center justify-between text-sm">
              <span className="text-slate-400">{label}:</span>
              <span className={highlight ? 'font-bold text-blue-400' : 'text-slate-200 font-medium'}>{value}</span>
            </div>
          ))}
        </div>

        {/* Progress bar */}
        <div className="mt-3 w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-700">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all duration-300"
            style={{ width: `${fill}%` }}
          />
        </div>

        <p className="mt-3 pt-3 border-t border-slate-700 text-xs text-slate-500">
          Last updated: {instrumentData.lastUpdated}
        </p>
      </div>
    </div>
  );
};

export default InstrumentDisplay;
