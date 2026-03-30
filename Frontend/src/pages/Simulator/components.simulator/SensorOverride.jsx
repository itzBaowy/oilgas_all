import React from 'react';

const SensorOverride = ({
  sensorData = { pressure: 100, temperature: 65, pumpRate: 120 },
  thresholds = { pressureLimit: 120, tempLimit: 90, pumpMaxRate: 200 },
  isDisabled = false,
  onSensorChange = () => {},
}) => {
  const sensors = [
    {
      key: 'pressure',
      icon: '📊',
      label: 'Pressure Override',
      value: sensorData.pressure,
      limit: thresholds.pressureLimit,
      min: 50, max: 300, step: 5,
      unit: 'psi',
    },
    {
      key: 'temperature',
      icon: '🌡️',
      label: 'Temperature Override',
      value: sensorData.temperature,
      limit: thresholds.tempLimit,
      min: 30, max: 150, step: 5,
      unit: '°C',
    },
    {
      key: 'pumpRate',
      icon: '⚡',
      label: 'Pump Rate Override',
      value: sensorData.pumpRate,
      limit: thresholds.pumpMaxRate || 200,
      min: 0, max: 1000, step: 10,
      unit: 'L/min',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {sensors.map(({ key, icon, label, value, limit, min, max, step, unit }) => {
        const exceeded = value > limit;
        return (
          <div key={key} className="flex flex-col gap-2">
            {/* Label row */}
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-slate-400 flex items-center gap-1.5">
                {icon} {label}
              </label>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full border ${
                exceeded
                  ? 'text-red-400 bg-red-900/40 border-red-500'
                  : 'text-emerald-400 bg-emerald-900/30 border-emerald-600'
              }`}>
                {exceeded ? '⚠️ EXCEEDED' : '✓ OK'}
              </span>
            </div>

            {/* Slider + number input row */}
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={min} max={max} step={step}
                value={value}
                disabled={isDisabled}
                onChange={(e) => onSensorChange(key, parseInt(e.target.value))}
                className="flex-1 h-2 appearance-none rounded-full bg-slate-700 accent-blue-500
                  disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              />
              <input
                type="number"
                min={min} max={max}
                value={value}
                disabled={isDisabled}
                onChange={(e) => onSensorChange(key, parseInt(e.target.value) || min)}
                className="w-20 text-center px-2 py-1.5 rounded-lg text-sm font-mono
                  bg-black/40 border border-slate-600 text-slate-100
                  focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/40
                  disabled:opacity-40 disabled:cursor-not-allowed
                  [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <span className="text-sm text-slate-500 w-10 shrink-0">{unit}</span>
            </div>

            {/* Help text */}
            <p className="text-xs text-slate-500 italic">
              Threshold: <strong className="text-slate-400">{limit} {unit}</strong>
              {exceeded && (
                <span className="text-red-400 ml-1">
                  (+{(value - limit).toFixed(1)} over)
                </span>
              )}
            </p>
          </div>
        );
      })}
    </div>
  );
};

export default SensorOverride;
