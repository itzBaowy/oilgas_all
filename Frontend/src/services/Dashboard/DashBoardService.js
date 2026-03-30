import api from "../../configs/axiosConfig";

// Admin Dashboard
export const getAdminDashboardService = () => {
  return api.get("/api/dashboard/admin");
};

// Supervisor Dashboard
export const getSupervisorDashboardService = () => {
  return api.get("/api/dashboard/supervisor");
};

// Engineer Dashboard
export const getEngineerDashboardService = () => {
  return api.get("/api/dashboard/engineer");
};
