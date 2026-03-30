export const formatPressure = (value) => {
  if (value === null || value === undefined) return "N/A";
  return parseFloat(value).toFixed(2);
};

export const formatTemperature = (value) => {
  if (value === null || value === undefined) return "N/A";
  return Math.round(parseFloat(value));
};

export const formatPumpRate = (value) => {
  if (value === null || value === undefined) return "N/A";
  return parseFloat(value).toFixed(1);
};

export const getReadingUnit = (type) => {
  if (type === "PRESSURE_ANOMALY") return "psi";
  if (type === "TEMPERATURE_ANOMALY") return "°C";
  if (type === "EQUIPMENT_FAILURE") return "L/min";
  return "";
};


export const getReadingLabel = (type) => {
  if (type === "PRESSURE_ANOMALY") return "Pressure";
  if (type === "TEMPERATURE_ANOMALY") return "Temperature";
  if (type === "EQUIPMENT_FAILURE") return "Pump Rate";
  return "Reading";
};

export const formatReadingByType = (value, type) => {
  if (value === null || value === undefined) return "N/A";
  
  if (type === "PRESSURE_ANOMALY") return formatPressure(value);
  if (type === "TEMPERATURE_ANOMALY") return formatTemperature(value);
  if (type === "EQUIPMENT_FAILURE") return formatPumpRate(value);
  
  return String(value);
};
