import React from 'react';

const SensorStatusTable = ({
  sensorData = { pressure: 100, temperature: 65, pumpRate: 120 },
  thresholds = { pressureLimit: 120, tempLimit: 90, pumpMaxRate: 200 },
}) => {
  const rows = [
    { label: 'Pressure',    value: sensorData.pressure,    limit: thresholds.pressureLimit,        unit: 'psi' },
    { label: 'Temperature', value: sensorData.temperature, limit: thresholds.tempLimit,             unit: '°C' },
    { label: 'Pump Rate',   value: sensorData.pumpRate,    limit: thresholds.pumpMaxRate || 200,    unit: 'L/min' },
  ];

  return (
    <div className="mt-6 pt-6 border-t border-slate-700">
      <p className="text-sm font-medium text-blue-400 uppercase tracking-wide mb-3">📋 Sensor Status</p>

      <div className="rounded-xl overflow-hidden border border-slate-700 bg-black/30">
        <table className="w-full text-sm">
          <thead className="bg-blue-500/10">
            <tr>
              {['Metric', 'Value', 'Threshold', 'Status'].map((h) => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-blue-400 uppercase tracking-wider">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ label, value, limit, unit }) => {
              const isAlert = value > limit;
              return (
                <tr key={label} className="border-t border-slate-800 hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3 text-slate-300">{label}</td>
                  <td className="px-4 py-3 font-mono text-slate-100">{value.toFixed(1)} {unit}</td>
                  <td className="px-4 py-3 text-slate-400">{limit} {unit}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${
                      isAlert
                        ? 'bg-red-900/40 text-red-400 border-red-500 animate-pulse'
                        : 'bg-emerald-900/40 text-emerald-400 border-emerald-500'
                    }`}>
                      {isAlert ? 'ALERT' : 'OK'}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SensorStatusTable;
