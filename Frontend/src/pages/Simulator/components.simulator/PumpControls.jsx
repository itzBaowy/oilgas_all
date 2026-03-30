import React from 'react';

const PumpControls = ({
  extractAmount = 500,
  isExtracting = false,
  isPumping = false,
  isDisabled = false,
  hasError = false,
  onExtractOil = () => {},
  onToggleAutoExtract = () => {},
  onStopPump = () => {},
}) => {
  return (
    <>
      {/* Manual Extract */}
      <div className="mt-6">
        <p className="text-sm font-medium text-blue-400 uppercase tracking-wide mb-3">Manual Extract</p>
        <button
          onClick={onExtractOil}
          disabled={isDisabled || isExtracting || isPumping}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg
            bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-semibold text-sm
            hover:bg-emerald-500/30 hover:border-emerald-500/70 hover:shadow-lg hover:shadow-emerald-500/20
            disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200"
        >
          🛢️ Extract Oil (+{extractAmount}L)
        </button>
      </div>

      {/* Auto Extract */}
      <div className="mt-6 pt-6 border-t border-slate-700">
        <p className="text-sm font-medium text-blue-400 uppercase tracking-wide mb-3">Auto Extract (Continuous)</p>

        <div className={`grid gap-3 ${hasError ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {/* Start / Stop Auto */}
          <button
            onClick={onToggleAutoExtract}
            disabled={isDisabled}
            className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-semibold text-sm
              border transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed
              ${isExtracting
                ? 'bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-500/30'
                : 'bg-slate-700/50 text-slate-400 border-slate-600/40 hover:bg-slate-700 hover:border-slate-500 hover:text-slate-200'
              }`}
          >
            {isExtracting ? '⏸️ Stop Auto' : '▶️ Start Auto'}
          </button>

          {/* Emergency Stop — chỉ hiện khi có lỗi */}
          {hasError && (
            <button
              onClick={onStopPump}
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-semibold text-sm
                border border-red-500 bg-red-500/20 text-red-400
                hover:bg-red-500/30 hover:shadow-lg hover:shadow-red-500/20
                transition-all duration-200"
            >
              ⏹️ Emergency Stop
            </button>
          )}
        </div>
      </div>
    </>
  );
};

export default PumpControls;
