import React from 'react';

const TankVolumeDisplay = ({
  instrumentData = { currentVolume: 0, maxCapacity: 10000, lastUpdated: '--' },
}) => {
  const fill = Math.min(100, Math.max(0, (instrumentData.currentVolume / instrumentData.maxCapacity) * 100));

  const barColor =
    fill >= 90 ? 'from-red-500 to-red-400' :
    fill >= 70 ? 'from-amber-500 to-amber-400' :
    'from-blue-500 to-emerald-500';

  return (
    <div className="mt-4 p-5 rounded-xl border-2 border-blue-500 bg-gradient-to-br from-slate-800 to-slate-900">
      {/* Header row */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <span className="text-4xl">🛢️</span>
          <div>
            <p className="text-xs text-slate-400 uppercase tracking-wide">Tank Volume</p>
            <p className="text-3xl font-bold text-blue-400 mt-1">
              {(instrumentData.currentVolume || 0).toLocaleString()} L
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xs text-slate-500">Capacity</p>
          <p className="text-base font-semibold text-slate-200 mt-0.5">
            {(instrumentData.maxCapacity || 10000).toLocaleString()} L
          </p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-700 mb-3">
        <div
          className={`h-full bg-gradient-to-r ${barColor} transition-all duration-500 shadow-lg`}
          style={{ width: `${fill}%` }}
        />
      </div>

      {/* Footer row */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">
          Fill Level:{' '}
          <span className={`font-bold text-base ${fill >= 90 ? 'text-red-400' : fill >= 70 ? 'text-amber-400' : 'text-blue-400'}`}>
            {fill.toFixed(1)}%
          </span>
        </p>
        <p className="text-xs text-slate-500">{instrumentData.lastUpdated}</p>
      </div>
    </div>
  );
};

export default TankVolumeDisplay;
