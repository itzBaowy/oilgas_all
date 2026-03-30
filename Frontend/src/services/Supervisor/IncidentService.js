/**
 * INCIDENT SERVICE - PRODUCTION
 * 
 * Pure API integration layer for Incident Management.
 * See BACKEND_INTEGRATION_SPECS.md for endpoint contracts.
 * 
 * API Endpoints:
 *   GET    /api/incidents            - List with filters
 *   GET    /api/incidents/:id        - Get single
 *   POST   /api/incidents            - Create incident
 *   POST   /api/incidents/:id/acknowledge - Engineer action
 *   POST   /api/incidents/:id/respond     - Supervisor action
 *   GET    /api/incidents/active-alerts   - Dashboard alerts
 *   GET    /api/system-config             - Get thresholds
 *   PUT    /api/system-config             - Update thresholds
 */

import api from "@/configs/axiosConfig";

/**
 * Get incidents with filtering and pagination
 * 
 * @param {Object} params - Filter parameters
 * @param {string} [params.incidentId] - Filter by incident ID
 * @param {string} [params.instrumentId] - Filter by instrument ID
 * @param {string} [params.status] - Filter by status (OPEN, ACKNOWLEDGED, IN_PROGRESS, RESOLVED)
 * @param {string} [params.severity] - Filter by severity (WARNING, CRITICAL, FATAL)
 * @param {string} [params.type] - Filter by incident type
 * @param {number} [params.page=1] - Page number
 * @param {number} [params.pageSize=10] - Items per page
 * @returns {Promise<Object>} Paginated incidents response
 */
export const GetIncidentsService = async (params = {}) => {
  return api.get("/api/incidents", { params });
};

/**
 * Get incidents assigned to current engineer
 *
 * @param {Object} params - Filter parameters
 * @param {string} [params.status] - Filter by status
 * @param {string} [params.severity] - Filter by severity
 * @param {number} [params.page=1] - Page number
 * @param {number} [params.pageSize=10] - Items per page
 * @returns {Promise<Object>} Paginated engineer tasks response
 */
export const GetMyTasksService = async (params = {}) => {
  return api.get("/api/incidents/my-tasks", { params });
};

/**
 * Get single incident by ID
 * 
 * @param {string} incidentId - The incident ID
 * @returns {Promise<Object>} Incident details
 */
export const GetIncidentByIdService = async (incidentId) => {
  return api.get(`/api/incidents/${incidentId}`);
};

/**
 * Create a new incident
 * 
 * @param {Object} data - Incident data
 * @param {string} data.instrumentId - The instrument ID
 * @param {string} data.type - Incident type
 * @param {string} data.severity - Incident severity
 * @param {string} data.description - Incident description
 * @returns {Promise<Object>} Created incident
 */
export const CreateIncidentService = async (data) => {
  return api.post("/api/incidents", data);
};

/**
 * Acknowledge an incident (Engineer action)
 * Changes status from OPEN → ACKNOWLEDGED
 * 
 * @param {string} incidentId - The incident ID to acknowledge
 * @returns {Promise<Object>} Updated incident
 */
export const AcknowledgeIncidentService = async (incidentId) => {
  return api.post(`/api/incidents/${incidentId}/acknowledge`);
};

/**
 * Submit repair result for supervisor verification (Engineer action)
 * Changes status from ACKNOWLEDGED -> PENDING_VERIFICATION
 *
 * @param {string} incidentId - The incident ID to submit
 * @param {Object} data - Repair payload
 * @param {string} data.rootCause - Root cause text
 * @param {string} data.repairNotes - Repair note details
 * @param {Array} [data.equipment] - Equipment/parts used
 * @returns {Promise<Object>} Updated incident
 */
export const SubmitRepairService = async (incidentId, data) => {
  return api.post(`/api/incidents/${incidentId}/submit-repair`, data);
};

/**
 * Respond to an incident (Supervisor action)
 * Changes status to IN_PROGRESS or RESOLVED
 * 
 * @param {string} incidentId - The incident ID to respond to
 * @param {Object} data - Response data
 * @param {string} [data.status='RESOLVED'] - Target status: 'IN_PROGRESS' or 'RESOLVED'
 * @returns {Promise<Object>} Updated incident
 */
export const RespondToIncidentService = async (incidentId, data) => {
  return api.post(`/api/incidents/${incidentId}/respond`, data);
};

/**
 * Report a manual incident (Supervisor or Engineer)
 * Creates a new incident for an instrument based on manual observation
 * 
 * @param {Object} data - Report data
 * @param {string} data.instrumentId - Instrument ID (e.g. "INS-001")
 * @param {string} data.instrumentName - Instrument name
 * @param {string} data.type - Incident type
 * @param {string} data.severity - Incident severity
 * @param {string} data.description - Detailed description (min 10 chars)
 * @returns {Promise<Object>} Created incident
 */
export const ReportManualIncidentService = async (data) => {
  return api.post("/api/incidents/report-manual", data);
};

/**
 * Get active alerts for real-time monitoring dashboard
 * Returns only OPEN or ACKNOWLEDGED incidents, sorted by severity
 * 
 * @returns {Promise<Object>} Active alerts with count and severity info
 */
export const GetActiveAlertsService = async () => {
  return api.get("/api/incidents/active-alerts");
};

/**
 * Get available engineers for incident assignment (Supervisor only)
 * Returns engineers prioritized by: rig assignment + workload
 * 
 * @param {string} incidentId - The incident ID
 * @returns {Promise<Object>} Prioritized list of engineers
 */
export const GetAvailableEngineersService = async (incidentId) => {
  return api.get(`/api/incidents/${incidentId}/available-engineers`);
};

/**
 * Assign an engineer to handle an incident (Supervisor only)
 * Changes status from OPEN -> ACKNOWLEDGED with assigned engineer
 * 
 * @param {string} incidentId - The incident ID
 * @param {string} engineerId - The engineer's user ID
 * @returns {Promise<Object>} Updated incident
 */
export const AssignEngineerToIncidentService = async (incidentId, engineerId) => {
  return api.post(`/api/incidents/${incidentId}/assign-engineer`, { engineerId });
};

/**
 * Get system configuration (thresholds, limits, etc.)
 * 
 * @returns {Promise<Object>} System configuration
 */
export const GetIncidentConfigsService = async () => {
  return api.get("/api/system-config");
};

/**
 * Update system configuration (Admin only)
 * 
 * @param {Object} config - Configuration updates
 * @param {number} [config.pressureLimit] - Pressure threshold
 * @param {number} [config.tempLimit] - Temperature threshold
 * @returns {Promise<Object>} Updated configuration
 */
export const UpdateIncidentConfigsService = async (config) => {
  return api.put("/api/system-config", config);
};

/**
 * Check if an instrument is locked due to active incident
 * 
 * Queries existing incidents filtered by instrumentId with OPEN/ACKNOWLEDGED status.
 * An instrument is considered "locked" if it has any active (non-resolved) incident.
 * 
 * @param {string} instrumentId - The instrument ID to check (e.g. "INS-001")
 * @returns {Promise<Object>} Lockdown status and active incident details if any
 */
export const CheckLockdownService = async (instrumentId) => {
  const response = await api.get("/api/incidents", {
    params: {
      filters: JSON.stringify({ instrumentId }),
      pageSize: 1,
    },
  });

  const items = response.data?.data?.items || [];
  const activeIncident = items.find((inc) =>
    ["OPEN", "ACKNOWLEDGED", "PENDING_VERIFICATION", "IN_PROGRESS"].includes(inc.status)
  );

  return {
    data: {
      data: {
        isLocked: !!activeIncident,
        incidentDetails: activeIncident || null,
      },
    },
  };
};

/**
 * Alias for CheckLockdownService (for backward compatibility)
 */
export const CheckInstrumentLockdownService = CheckLockdownService;

export default {
  GetIncidentsService,
  GetMyTasksService,
  GetIncidentByIdService,
  CreateIncidentService,
  AcknowledgeIncidentService,
  SubmitRepairService,
  RespondToIncidentService,
  ReportManualIncidentService,
  GetActiveAlertsService,
  GetAvailableEngineersService,
  AssignEngineerToIncidentService,
  GetIncidentConfigsService,
  UpdateIncidentConfigsService,
  CheckLockdownService,
  CheckInstrumentLockdownService,
};
