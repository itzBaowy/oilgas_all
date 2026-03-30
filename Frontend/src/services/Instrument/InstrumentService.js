import api from "../../configs/axiosConfig";

//READ OPERATIONS

/**
 * Get list of instruments with filters & pagination
 * @param {Object} params - { page, limit, type, status, location, search }
 */
export const GetInstrumentsService = async (params = {}) => {
  return api.get("/api/instruments", { params });
};

export const GetInstrumentByIdService = async (instrumentId) => {
  return api.get(`/api/instruments/${instrumentId}`);
};

export const GetInstrumentTypesService = async () => {
  return api.get("/api/instruments/types");
};

export const GetInstrumentStatusesService = async () => {
  return api.get("/api/instruments/statuses");
};

export const GetLocationsService = async () => {
  return api.get("/api/instruments/locations");
};

export const GetEngineersService = async () => {
  return api.get("/api/users", {
    params: { role: "Engineer" },
  });
};

//WRITE OPERATIONS

/**
 * Create new instrument
 * @param {Object} payload - Instrument data
 */
export const CreateInstrumentService = async (payload) => {
  return api.post("/api/instruments", payload);
};

/**
 * Update instrument
 * @param {string} instrumentId
 * @param {Object} payload - Updated instrument data
 */
export const UpdateInstrumentService = async (instrumentId, payload) => {
  return api.put(`/api/instruments/${instrumentId}`, payload);
};

/**
 * Decommission instrument (status change, NOT delete)
 * @param {string} instrumentId
 * @param {string} reason - Decommission reason
 */
export const DecommissionInstrumentService = async (instrumentId, reason = "") => {
  return api.patch(`/api/instruments/${instrumentId}/decommission`, { reason });
};

/**
 * Assign engineer to instrument
 * @param {string} instrumentId
 * @param {string} engineerId
 * @param {string} role
 */
export const AssignEngineerService = async (instrumentId, engineerId, role) => {
  return api.post(`/api/instruments/${instrumentId}/assign`, { engineerId, role });
};

/**
 * Remove engineer assignment from instrument
 * @param {string} instrumentId
 * @param {string} engineerId
 */
export const RemoveEngineerAssignmentService = async (instrumentId, engineerId) => {
  return api.delete(`/api/instruments/${instrumentId}/assign/${engineerId}`);
};

//MAINTENANCE HISTORY

/**
 * Get all instrument maintenance history with filters & pagination
 * @param {Object} params - { page, pageSize, instrumentId, type, status, startDate, endDate, search }
 */
export const GetInstrumentMaintenanceHistoryService = async (params = {}) => {
  return api.get("/api/instruments/maintenance-history", { params });
};

/**
 * Get maintenance history GROUPED by instrument (accordion view)
 * @param {Object} params - { type, status, startDate, endDate, search }
 */
export const GetInstrumentMaintenanceGroupedService = async (params = {}) => {
  return api.get("/api/instruments/maintenance-grouped", { params });
};

/**
 * Get maintenance history for a specific instrument
 * @param {string} instrumentId
 * @param {Object} params - optional filters
 */
export const GetInstrumentMaintenanceByIdService = async (instrumentId, params = {}) => {
  return api.get(`/api/instruments/${instrumentId}/maintenance-history`, { params });
};

/**
 * Get maintenance types for dropdown
 */
export const GetInstrumentMaintenanceTypesService = async () => {
  return api.get("/api/instruments/maintenance-history/types");
};

/**
 * Get maintenance statuses for dropdown
 */
export const GetInstrumentMaintenanceStatusesService = async () => {
  return api.get("/api/instruments/maintenance-statuses");
};

/**
 * Export instrument maintenance history to PDF
 * @param {Object} params - filters and export options
 */
export const ExportInstrumentMaintenanceHistoryPdfService = async (params = {}) => {
  return api.get("/api/instruments/maintenance-history/export/pdf", {
    params,
    responseType: "blob",
  });
};

/**
 * Export instrument maintenance history to CSV
 * @param {Object} params - filters and export options
 */
export const ExportInstrumentMaintenanceHistoryCsvService = async (params = {}) => {
  return api.get("/api/instruments/maintenance-history/export/csv", {
    params,
    responseType: "blob",
  });
};

/**
 * Get equipment list by instrument ID
 * @param {string} instrumentId
 */
export const GetEquipmentByInstrumentIdService = async (instrumentId) => {
  return api.get(`/api/instruments/${instrumentId}/equipment`);
};
