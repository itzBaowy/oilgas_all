import React from 'react';

const SimulatorHeader = ({ alertCount = 0, isExtracting = false, criticalThreshold = 3 }) => {
  const isCritical = alertCount >= criticalThreshold;

  return (
    <header className="flex flex-wrap items-center justify-between gap-4 mb-8 px-5 py-4 rounded-xl border border-slate-700 bg-white/5 backdrop-blur-sm">
      <h1 className="text-2xl md:text-3xl font-bold text-slate-100 tracking-tight">
        🛢️ Oil Pump Simulator
      </h1>

      <div className="flex flex-wrap items-center gap-2">
        {/* Always-visible mode badge */}
        <span className="px-4 py-1.5 rounded-full text-xs font-semibold border border-blue-500/50 bg-blue-500/20 text-blue-400">
          Test Mode
        </span>

        {/* Critical alert badge */}
        {isCritical && (
          <span className="px-4 py-1.5 rounded-full text-xs font-semibold border border-red-500/70 bg-red-500/20 text-red-400 animate-pulse">
            🚨 THRESHOLD ALERT ({alertCount} sensors)
          </span>
        )}

        {/* Extracting badge */}
        {isExtracting && (
          <span className="px-4 py-1.5 rounded-full text-xs font-semibold border border-emerald-500/60 bg-emerald-500/20 text-emerald-400 animate-pulse">
            ⚡ EXTRACTING
          </span>
        )}
      </div>
    </header>
  );
};

export default SimulatorHeader;
