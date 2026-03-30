import express from "express";
import { dashboardController } from "../controllers/dashboard.controller.js";
import { protect } from "../common/middlewares/protect.middleware.js";
import { checkPermission, checkRole } from "../common/middlewares/authorization.middleware.js";

const dashboardRouter = express.Router();

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Dashboard API by role
 */

/**
 * @swagger
 * /api/dashboard/admin:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get Admin Dashboard Data
 *     description: Returns summary and chart data for admin dashboard.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard data retrieved successfully
 */
dashboardRouter.get(
  "/admin",
  protect,
  checkRole(["Admin"]),
  checkPermission(["VIEW_DASHBOARD", "ALL"]),
  dashboardController.getAdminDashboard
);

/**
 * @swagger
 * /api/dashboard/supervisor:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get Supervisor Dashboard Data
 *     description: Returns real-time summary stats for Equipment, Warehouse, Instrument, and Incidents.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard data retrieved successfully
 */
dashboardRouter.get(
  "/supervisor",
  protect,
  checkRole(["Supervisor"]),
  checkPermission(["VIEW_DASHBOARD", "ALL"]),
  dashboardController.getSupervisorDashboard
);

/**
 * @swagger
 * /api/dashboard/engineer:
 *   get:
 *     tags: [Dashboard]
 *     summary: Get Engineer Dashboard Data
 *     description: Returns real-time operational summary for engineer dashboard.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard data retrieved successfully
 */
dashboardRouter.get(
  "/engineer",
  protect,
  checkRole(["Engineer"]),
  checkPermission(["VIEW_DASHBOARD", "ALL"]),
  dashboardController.getEngineerDashboard
);

export default dashboardRouter;
