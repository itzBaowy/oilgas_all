import api from "@/configs/axiosConfig";

/**
 * SIMULATOR SERVICE
 *
 * API layer for Oil Pump Simulator.
 * Calls POST /api/oil-transactions/simulate-pump
 *
 * Backend will:
 *  1. Pump oil_volume liters into the instrument tank
 *  2. Check sensor readings against Admin-configured thresholds (SystemConfig)
 *  3. Auto-create Incident(s) if any sensor exceeds threshold
 *  4. Emit socket events: simulator:tank_update, simulator:incident_created
 */

/**
 * Simulate a pump action - pumps oil + checks thresholds
 *
 * @param {Object} payload
 * @param {string} payload.instrument_id     - Instrument custom ID (e.g. "INS-001")
 * @param {string} payload.equipment_id      - Oil Pump equipment ID (e.g. "EQ-001")
 * @param {number} payload.pump_volume       - Liters to pump into tank
 * @param {number} [payload.sensor_pressure]    - Current pressure reading (psi)
 * @param {number} [payload.sensor_temperature] - Current temperature reading (°C)
 * @param {number} [payload.sensor_pump_rate]   - Current pump rate (L/min)
 * @returns {Promise} API response with instrument, transaction, thresholdCheck
 */
export const simulatePumpService = (payload) => {
  return api.post("/api/oil-transactions/simulate-pump", payload);
};
