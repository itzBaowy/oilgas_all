import api from "../../configs/axiosConfig";

/**
 * Get Supervisor Dashboard Data
 * Returns real-time stats for Equipment, Warehouse, Instrument, and Incidents.
 */
export const GetSupervisorDashboardService = async () => {
  return api.get("/api/dashboard/supervisor");
};
