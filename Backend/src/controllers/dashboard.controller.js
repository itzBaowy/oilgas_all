import { responseSuccess } from "../common/helpers/function.helper.js";
import { dashboardService } from "../services/dashboard.service.js";

export const dashboardController = {
  async getAdminDashboard(req, res, next) {
    const result = await dashboardService.getAdminDashboard(req);
    const response = responseSuccess(result, "Dashboard data retrieved successfully");
    res.status(response.statusCode).json(response);
  },

  async getSupervisorDashboard(req, res, next) {
    const result = await dashboardService.getSupervisorDashboard(req);
    const response = responseSuccess(result, "Dashboard data retrieved successfully");
    res.status(response.statusCode).json(response);
  },

  async getEngineerDashboard(req, res, next) {
    const result = await dashboardService.getEngineerDashboard(req);
    const response = responseSuccess(result, "Dashboard data retrieved successfully");
    res.status(response.statusCode).json(response);
  },
};
