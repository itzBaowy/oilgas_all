import React from 'react';

const EquipmentSelector = ({
  selectedEquipmentId = '',
  oilPumps = [],
  selectedEquipment = null,
  isDisabled = false,
  onChange = () => {},
}) => {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-medium text-slate-400">Select Oil Pump</label>

      <select
        value={selectedEquipmentId}
        onChange={(e) => onChange(e.target.value)}
        disabled={isDisabled}
        className="w-full px-4 py-3 rounded-lg text-sm bg-black/30 border border-slate-600 text-slate-100
          focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30
          disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <option value="">-- Select Oil Pump --</option>
        {oilPumps.map((pump) => (
          <option
            key={pump.equipmentId || pump.id}
            value={pump.equipmentId || pump.id}
            className="bg-slate-900 text-slate-100"
          >
            {pump.equipmentId || pump.id} — {pump.name}
          </option>
        ))}
      </select>

      {selectedEquipment && (
        <p className="text-xs text-slate-500 italic">
          Status: <span className="text-slate-300 font-medium">{selectedEquipment.status}</span>
          {' · '}
          Type: <span className="text-slate-300 font-medium">{selectedEquipment.type}</span>
        </p>
      )}
    </div>
  );
};

export default EquipmentSelector;
