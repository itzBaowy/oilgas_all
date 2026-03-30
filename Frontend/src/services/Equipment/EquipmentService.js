/**
 * EQUIPMENT SERVICE
 * 
 * Service layer for Equipment module API calls.
 * All API logic is centralized here for better separation of concerns.
 */

import api from "../../configs/axiosConfig";

// ==================== READ OPERATIONS ====================

/**
 * Get paginated list of equipments with filters
 * @param {Object} params - { page, limit, type, status, search, ... }
 */
export const GetEquipmentsService = (params = {}) => {
  return api.get("/api/equipments", { params });
};

/**
 * Get single equipment by ID
 * @param {string} equipmentId
 */
export const GetEquipmentByIdService = (equipmentId) => {
  return api.get(`/api/equipments/${equipmentId}`);
};

/**
 * Get equipment by instrument ID
 * @param {string} instrumentId
 */
export const GetEquipmentByInstrumentIdService = (instrumentId) => {
  return api.get(`/api/instruments/${instrumentId}/equipment`);
};

/**
 * Get maintenance history for single equipment
 * @param {string} equipmentId
 */
export const GetMaintenanceHistoryService = (equipmentId) => {
  return api.get(`/api/equipments/${equipmentId}/maintenance-history`);
};

/**
 * Get all maintenance history with filters
 * @param {Object} params - { page, limit, ... }
 */
export const GetAllMaintenanceHistoryService = (params = {}) => {
  return api.get("/api/equipments/maintenance-history", { params });
};

/**
 * Export equipment maintenance history to PDF
 * @param {Object} params - filters and export options
 */
export const ExportEquipmentMaintenanceHistoryPdfService = (params = {}) => {
  return api.get("/api/equipments/maintenance-history/export/pdf", {
    params,
    responseType: "blob",
  });
};

/**
 * Export equipment maintenance history to CSV
 * @param {Object} params - filters and export options
 */
export const ExportEquipmentMaintenanceHistoryCsvService = (params = {}) => {
  return api.get("/api/equipments/maintenance-history/export/csv", {
    params,
    responseType: "blob",
  });
};

/**
 * Get equipment types for dropdown
 */
export const GetEquipmentTypesService = () => {
  return api.get("/api/equipments/types");
};

/**
 * Get equipment statuses for dropdown
 */
export const GetEquipmentStatusesService = () => {
  return api.get("/api/equipments/statuses");
};

// ==================== WRITE OPERATIONS ====================

/**
 * Create new equipment
 * @param {Object} payload - Equipment data
 */
export const CreateEquipmentService = (payload) => {
  return api.post("/api/equipments", payload);
};

/**
 * Update equipment
 * @param {string} equipmentId
 * @param {Object} payload - Updated equipment data
 */
export const UpdateEquipmentService = (equipmentId, payload) => {
  return api.put(`/api/equipments/${equipmentId}`, payload);
};

/**
 * Delete equipment
 * @param {string} equipmentId
 */
export const DeleteEquipmentService = (equipmentId) => {
  return api.delete(`/api/equipments/${equipmentId}`);
};

// ==================== ENGINEER ASSIGNMENT ====================

/**
 * Get engineers for assign dropdown
 * Uses the same endpoint as Instrument - fetches users with role = Engineer
 */
export const GetEngineersService = () => {
  return api.get("/api/users", {
    params: { role: "Engineer" },
  });
};

/**
 * Assign engineer to equipment
 * @param {string} equipmentId
 * @param {string} engineerId
 * @param {string} role - "Primary" or "Support"
 */
export const AssignEngineerService = (equipmentId, engineerId, role) => {
  return api.post(`/api/equipments/${equipmentId}/assign`, { engineerId, role });
};

/**
 * Remove engineer assignment from equipment
 * @param {string} equipmentId
 * @param {string} engineerId
 */
export const RemoveEngineerAssignmentService = (equipmentId, engineerId) => {
  return api.delete(`/api/equipments/${equipmentId}/assign/${engineerId}`);
};

//MAINTENANCE SCHEDULE

/**
 * Schedule maintenance for an equipment
 * @param {string} equipmentId - Equipment custom ID (EQ-001)
 * @param {Object} payload - { engineerId, type, date, description?, cost? }
 */
export const ScheduleMaintenanceService = (equipmentId, payload) => {
  return api.post(`/api/equipments/${equipmentId}/maintenance`, payload);
};

/**
 * Get maintenance types for dropdown
 */
export const GetMaintenanceTypesService = () => {
  return api.get("/api/equipments/maintenance-history/types");
};

/**
 * Update maintenance record status
 * @param {string} id - MaintenanceHistory ObjectId
 * @param {Object} payload - { status, cost?, notes? }
 */
export const UpdateMaintenanceStatusService = (id, payload) => {
  return api.patch(`/api/equipments/maintenance-history/${id}/status`, payload);
};

/**
 * Simulate an equipment fault by injecting sensor readings.
 * Creates incidents if readings exceed Admin-configured thresholds.
 * @param {string} equipmentId - Equipment custom ID (EQ-001)
 * @param {Object} payload - { sensor_pressure?, sensor_temperature? }
 */
export const SimulateFaultEquipmentService = (equipmentId, payload) => {
  return api.post(`/api/equipments/${equipmentId}/simulate-fault`, payload);
};
