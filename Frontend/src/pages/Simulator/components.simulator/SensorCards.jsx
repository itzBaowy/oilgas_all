import React from 'react';

const SensorCards = ({
  sensorData = { pressure: 100, temperature: 65, pumpRate: 120 },
  thresholds = { pressureLimit: 120, tempLimit: 90, pumpMaxRate: 200 },
}) => {
  const cards = [
    { icon: '📊', label: 'Pressure',    value: sensorData.pressure,    limit: thresholds.pressureLimit,     unit: 'psi' },
    { icon: '🌡️', label: 'Temperature', value: sensorData.temperature, limit: thresholds.tempLimit,          unit: '°C' },
    { icon: '⚡', label: 'Pump Rate',   value: sensorData.pumpRate,    limit: thresholds.pumpMaxRate || 200, unit: 'L/min' },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
      {cards.map(({ icon, label, value, limit, unit }) => {
        const isAlert = value > limit;
        return (
          <div
            key={label}
            className={`flex items-center gap-3 p-4 rounded-xl border transition-all duration-300 hover:scale-[1.02] ${
              isAlert
                ? 'bg-red-950/30 border-red-500/60'
                : 'bg-black/30 border-slate-700 hover:border-blue-500/40'
            }`}
          >
            <span className="text-3xl leading-none">{icon}</span>
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="text-xs text-slate-500 uppercase tracking-wide">{label}</span>
              <span className={`text-xl font-bold truncate ${isAlert ? 'text-red-400' : 'text-blue-400'}`}>
                {value.toFixed(1)} {unit}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default SensorCards;
