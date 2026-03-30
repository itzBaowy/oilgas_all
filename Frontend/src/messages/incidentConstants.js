// Incident Status
export const INCIDENT_STATUS = {
  OPEN: "OPEN",
  ACKNOWLEDGED: "ACKNOWLEDGED",
  PENDING_VERIFICATION: "PENDING_VERIFICATION",
  IN_PROGRESS: "IN_PROGRESS",
  RESOLVED: "RESOLVED",
};

// Incident Severity Levels
export const INCIDENT_SEVERITY = {
  WARNING: "WARNING",
  CRITICAL: "CRITICAL",
  FATAL: "FATAL",
};

// Incident Types
export const INCIDENT_TYPE = {
  PRESSURE_ANOMALY: "PRESSURE_ANOMALY",
  TEMPERATURE_ANOMALY: "TEMPERATURE_ANOMALY",
  LEAKAGE: "LEAKAGE",
  EQUIPMENT_FAILURE: "EQUIPMENT_FAILURE",
  SENSOR_MALFUNCTION: "SENSOR_MALFUNCTION",
};

// Default Threshold Values
export const INCIDENT_THRESHOLDS = {
  PRESSURE_LIMIT: 120,
  TEMP_LIMIT: 90,
};

// Permissions - Synced with menuConfig.js permissionMenuMap
export const INCIDENT_PERMISSIONS = {
  VIEW_INCIDENT: "VIEW_INCIDENT",
  ACKNOWLEDGE_ALERT: "ACKNOWLEDGE_ALERT",
  RESPOND_INCIDENT: "RESPOND_INCIDENT",
  HANDLE_INCIDENT: "HANDLE_INCIDENT",
  CONFIGURE_INCIDENT_THRESHOLDS: "CONFIGURE_INCIDENT_THRESHOLDS",
  ALL: "ALL",
};

// Permission Groups by Role
export const ROLE_PERMISSIONS = {
  ADMIN: [
    INCIDENT_PERMISSIONS.VIEW_INCIDENT,
    INCIDENT_PERMISSIONS.CONFIGURE_INCIDENT_THRESHOLDS,
  ],
  SUPERVISOR: [
    INCIDENT_PERMISSIONS.VIEW_INCIDENT,
    INCIDENT_PERMISSIONS.RESPOND_INCIDENT,
    INCIDENT_PERMISSIONS.HANDLE_INCIDENT,
  ],
  ENGINEER: [
    INCIDENT_PERMISSIONS.VIEW_INCIDENT,
    INCIDENT_PERMISSIONS.ACKNOWLEDGE_ALERT,
  ],
};

// Menu IDs mapping - Synced with menuConfig.js
export const INCIDENT_MENU_IDS = {
  REALTIME_ALERTS: "incident-management.realtime-alerts",
  ACTION_APPROVAL: "incident-management.action-approval",
  INCIDENT_LOGS: "incident-logs",
  THRESHOLDS: "thresholds",
};

// Status Transitions
export const STATUS_TRANSITIONS = {
  OPEN: ["ACKNOWLEDGED", "PENDING_VERIFICATION", "RESOLVED"],
  ACKNOWLEDGED: ["PENDING_VERIFICATION", "RESOLVED"],
  PENDING_VERIFICATION: ["RESOLVED"],
  IN_PROGRESS: ["RESOLVED"],
  RESOLVED: [],
};

// Permission Utilities
export const hasPermission = (permissions, requiredPermission) => {
  if (!permissions || !Array.isArray(permissions)) return false;
  if (permissions.includes(INCIDENT_PERMISSIONS.ALL)) return true;
  return permissions.includes(requiredPermission);
};

export const hasAnyPermission = (permissions, requiredPermissions) => {
  if (!permissions || !Array.isArray(permissions)) return false;
  if (permissions.includes(INCIDENT_PERMISSIONS.ALL)) return true;
  return requiredPermissions.some((perm) => permissions.includes(perm));
};

export const hasAllPermissions = (permissions, requiredPermissions) => {
  if (!permissions || !Array.isArray(permissions)) return false;
  if (permissions.includes(INCIDENT_PERMISSIONS.ALL)) return true;
  return requiredPermissions.every((perm) => permissions.includes(perm));
};

// Action Permission Checks
export const canViewIncident = (permissions) => {
  return hasPermission(permissions, INCIDENT_PERMISSIONS.VIEW_INCIDENT);
};

export const canAcknowledge = (permissions, status) => {
  return (
    hasPermission(permissions, INCIDENT_PERMISSIONS.ACKNOWLEDGE_ALERT) &&
    status === INCIDENT_STATUS.OPEN
  );
};

export const canRespond = (permissions, status) => {
  const canHandle = hasAnyPermission(permissions, [
    INCIDENT_PERMISSIONS.RESPOND_INCIDENT,
    INCIDENT_PERMISSIONS.HANDLE_INCIDENT,
  ]);
  return canHandle && status !== INCIDENT_STATUS.RESOLVED;
};

export const canConfigureThresholds = (permissions) => {
  return hasPermission(permissions, INCIDENT_PERMISSIONS.CONFIGURE_INCIDENT_THRESHOLDS);
};

export const isViewOnly = (permissions, status) => {
  if (status === INCIDENT_STATUS.RESOLVED) return true;
  
  const canDoAction = hasAnyPermission(permissions, [
    INCIDENT_PERMISSIONS.ACKNOWLEDGE_ALERT,
    INCIDENT_PERMISSIONS.RESPOND_INCIDENT,
    INCIDENT_PERMISSIONS.HANDLE_INCIDENT,
  ]);
  
  return !canDoAction;
};

// Get available actions for user
export const getAvailableActions = (permissions, status) => {
  const actions = [];
  
  if (canViewIncident(permissions)) actions.push("VIEW");
  if (canAcknowledge(permissions, status)) actions.push("ACKNOWLEDGE");
  if (canRespond(permissions, status)) actions.push("RESPOND");
  if (canConfigureThresholds(permissions)) actions.push("CONFIGURE");
  
  return actions;
};

// UI Colors
export const STATUS_COLORS = {
  OPEN: { bg: "#fef2f2", color: "#ef4444", border: "#fecaca" },
  ACKNOWLEDGED: { bg: "#fffbeb", color: "#d97706", border: "#fde68a" },
  PENDING_VERIFICATION: { bg: "#eff6ff", color: "#3b82f6", border: "#bfdbfe" },
  IN_PROGRESS: { bg: "#eff6ff", color: "#3b82f6", border: "#bfdbfe" },
  RESOLVED: { bg: "#ecfdf5", color: "#10b981", border: "#a7f3d0" },
};

export const SEVERITY_COLORS = {
  WARNING: { bg: "#fffbeb", color: "#d97706" },
  CRITICAL: { bg: "#fef2f2", color: "#ef4444" },
  FATAL: { bg: "#450a0a", color: "#fca5a5" },
};

export const INCIDENT_STATUS_COLORS = {
  OPEN: "#ef4444",
  ACKNOWLEDGED: "#f59e0b",
  PENDING_VERIFICATION: "#3b82f6",
  IN_PROGRESS: "#3b82f6",
  RESOLVED: "#10b981",
};

export const INCIDENT_SEVERITY_COLORS = {
  WARNING: "#f59e0b",
  CRITICAL: "#ef4444",
  FATAL: "#7f1d1d",
};

export const INCIDENT_TYPE_LABELS = {
  PRESSURE_ANOMALY: "Pressure Anomaly",
  TEMPERATURE_ANOMALY: "Temperature Anomaly",
  LEAKAGE: "Leakage Detected",
  EQUIPMENT_FAILURE: "Equipment Failure",
  SENSOR_MALFUNCTION: "Sensor Malfunction",
};

// Maintenance display categories (UI only — no new DB status)
// OPEN / ACKNOWLEDGED = Unassigned maintenance (chưa cử người)
// IN_PROGRESS = Assigned maintenance (đã cử người)
export const MAINTENANCE_DISPLAY = {
  UNASSIGNED: {
    label: "Maintenance - Unassigned",
    shortLabel: "Unassigned",
    color: "#f59e0b",
    bg: "#fffbeb",
    border: "#fde68a",
  },
  ASSIGNED: {
    label: "Maintenance - Assigned",
    shortLabel: "Assigned",
    color: "#3b82f6",
    bg: "#eff6ff",
    border: "#bfdbfe",
  },
};

export const getMaintenanceCategory = (incidentStatus) => {
  if (!incidentStatus) return null;
  if (["ACKNOWLEDGED", "PENDING_VERIFICATION", "IN_PROGRESS"].includes(incidentStatus)) return MAINTENANCE_DISPLAY.ASSIGNED;
  if (incidentStatus === "OPEN") return MAINTENANCE_DISPLAY.UNASSIGNED;
  return null;
};

// Pagination
export const INCIDENT_PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  LIMIT_OPTIONS: [5, 10, 20, 50],
};

// User Roles
export const USER_ROLES = {
  ADMIN: "ADMIN",
  SUPERVISOR: "SUPERVISOR",
  ENGINEER: "ENGINEER",
};
