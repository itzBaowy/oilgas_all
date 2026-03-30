/**
 * HTTP Methods Constants
 */
export const HTTP_METHODS = {
  GET: "GET",
  POST: "POST",
  PUT: "PUT",
  PATCH: "PATCH",
  DELETE: "DELETE",
};

/**
 * HTTP Status Codes Constants
 * Based on RFC standards
 */
export const HTTP_STATUS_CODES = {
  // 1xx Informational
  CONTINUE: 100,
  SWITCHING_PROTOCOLS: 101,
  PROCESSING: 102,

  // 2xx Success
  OK: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NON_AUTHORITATIVE_INFORMATION: 203,
  NO_CONTENT: 204,
  RESET_CONTENT: 205,
  PARTIAL_CONTENT: 206,
  MULTI_STATUS: 207,

  // 3xx Redirection
  MULTIPLE_CHOICES: 300,
  MOVED_PERMANENTLY: 301,
  MOVED_TEMPORARILY: 302,
  SEE_OTHER: 303,
  NOT_MODIFIED: 304,
  USE_PROXY: 305,
  TEMPORARY_REDIRECT: 307,
  PERMANENT_REDIRECT: 308,

  // 4xx Client Errors
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  PAYMENT_REQUIRED: 402,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  NOT_ACCEPTABLE: 406,
  PROXY_AUTHENTICATION_REQUIRED: 407,
  REQUEST_TIMEOUT: 408,
  CONFLICT: 409,
  GONE: 410,
  LENGTH_REQUIRED: 411,
  PRECONDITION_FAILED: 412,
  REQUEST_TOO_LONG: 413,
  REQUEST_URI_TOO_LONG: 414,
  UNSUPPORTED_MEDIA_TYPE: 415,
  REQUESTED_RANGE_NOT_SATISFIABLE: 416,
  EXPECTATION_FAILED: 417,
  IM_A_TEAPOT: 418,
  INSUFFICIENT_SPACE_ON_RESOURCE: 419,
  METHOD_FAILURE: 420,
  MISDIRECTED_REQUEST: 421,
  UNPROCESSABLE_ENTITY: 422,
  LOCKED: 423,
  FAILED_DEPENDENCY: 424,
  PRECONDITION_REQUIRED: 428,
  TOO_MANY_REQUESTS: 429,
  REQUEST_HEADER_FIELDS_TOO_LARGE: 431,
  UNAVAILABLE_FOR_LEGAL_REASONS: 451,

  // 5xx Server Errors
  INTERNAL_SERVER_ERROR: 500,
  NOT_IMPLEMENTED: 501,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
  GATEWAY_TIMEOUT: 504,
  HTTP_VERSION_NOT_SUPPORTED: 505,
  INSUFFICIENT_STORAGE: 507,
  NETWORK_AUTHENTICATION_REQUIRED: 511,
};

/**
 * Get all available HTTP methods as array
 */
export const getAvailableMethods = () => {
  return Object.values(HTTP_METHODS);
};

/**
 * Get commonly used status codes for filtering
 */
export const getCommonStatusCodes = () => {
  return [
    HTTP_STATUS_CODES.OK,
    HTTP_STATUS_CODES.CREATED,
    HTTP_STATUS_CODES.ACCEPTED,
    HTTP_STATUS_CODES.NO_CONTENT,
    HTTP_STATUS_CODES.BAD_REQUEST,
    HTTP_STATUS_CODES.UNAUTHORIZED,
    HTTP_STATUS_CODES.FORBIDDEN,
    HTTP_STATUS_CODES.NOT_FOUND,
    HTTP_STATUS_CODES.METHOD_NOT_ALLOWED,
    HTTP_STATUS_CODES.CONFLICT,
    HTTP_STATUS_CODES.UNPROCESSABLE_ENTITY,
    HTTP_STATUS_CODES.TOO_MANY_REQUESTS,
    HTTP_STATUS_CODES.INTERNAL_SERVER_ERROR,
    HTTP_STATUS_CODES.BAD_GATEWAY,
    HTTP_STATUS_CODES.SERVICE_UNAVAILABLE,
    HTTP_STATUS_CODES.GATEWAY_TIMEOUT,
  ];
};

/**
 * Get all 2xx success status codes
 */
export const getSuccessStatusCodes = () => {
  return Object.values(HTTP_STATUS_CODES).filter(
    (code) => code >= 200 && code < 300
  );
};

/**
 * Get all 4xx client error status codes
 */
export const getClientErrorStatusCodes = () => {
  return Object.values(HTTP_STATUS_CODES).filter(
    (code) => code >= 400 && code < 500
  );
};

/**
 * Get all 5xx server error status codes
 */
export const getServerErrorStatusCodes = () => {
  return Object.values(HTTP_STATUS_CODES).filter(
    (code) => code >= 500 && code < 600
  );
};

/**
 * Get all error status codes (4xx and 5xx)
 */
export const getAllErrorStatusCodes = () => {
  return [
    ...getClientErrorStatusCodes(),
    ...getServerErrorStatusCodes(),
  ];
};

/**
 * Status code categories for UI display
 */
export const STATUS_CODE_CATEGORIES = {
  SUCCESS: {
    label: "Success (2xx)",
    codes: getSuccessStatusCodes(),
    color: "#10b981",
  },
  CLIENT_ERROR: {
    label: "Client Errors (4xx)",
    codes: getClientErrorStatusCodes(),
    color: "#f59e0b",
  },
  SERVER_ERROR: {
    label: "Server Errors (5xx)",
    codes: getServerErrorStatusCodes(),
    color: "#ef4444",
  },
};

/**
 * Get status code category
 */
export const getStatusCodeCategory = (statusCode) => {
  if (statusCode >= 200 && statusCode < 300) return "SUCCESS";
  if (statusCode >= 400 && statusCode < 500) return "CLIENT_ERROR";
  if (statusCode >= 500) return "SERVER_ERROR";
  return "OTHER";
};

/**
 * Get color for status code
 */
export const getStatusCodeColor = (statusCode) => {
  const category = getStatusCodeCategory(statusCode);
  return STATUS_CODE_CATEGORIES[category]?.color || "#9ca3af";
};

export const PAGINATION_DEFAULTS = {
  PAGE: 1,
  PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
  MAX_VISIBLE_PAGES: 5,
};

export const FILTER_DEFAULTS = {
  method: "",
  statusCode: "",
  userEmail: "",
  ipAddress: "",
};

/**
 * Audit Log Actions Constants
 */
export const AUDIT_LOG_ACTIONS = {
  CREATE_USER: "CREATE_USER",
  UPDATE_USER: "UPDATE_USER",
  DELETE_USER: "DELETE_USER",
  CREATE_ROLE: "CREATE_ROLE",
  UPDATE_ROLE: "UPDATE_ROLE",
  DELETE_ROLE: "DELETE_ROLE",
  CREATE_EQUIPMENT: "CREATE_EQUIPMENT",
  UPDATE_EQUIPMENT: "UPDATE_EQUIPMENT",
  DELETE_EQUIPMENT: "DELETE_EQUIPMENT",
  CREATE_WAREHOUSE: "CREATE_WAREHOUSE",
  UPDATE_WAREHOUSE: "UPDATE_WAREHOUSE",
  DELETE_WAREHOUSE: "DELETE_WAREHOUSE",
  CREATE_INSTRUMENT: "CREATE_INSTRUMENT",
  UPDATE_INSTRUMENT: "UPDATE_INSTRUMENT",
  DELETE_INSTRUMENT: "DELETE_INSTRUMENT",
  LOGIN: "LOGIN",
  LOGOUT: "LOGOUT",
  PASSWORD_CHANGE: "PASSWORD_CHANGE",
  PERMISSION_CHANGE: "PERMISSION_CHANGE",
};

/**
 * Audit Log Entity Types
 */
export const AUDIT_LOG_ENTITY_TYPES = {
  USER: "USER",
  ROLE: "ROLE",
  EQUIPMENT: "EQUIPMENT",
  WAREHOUSE: "WAREHOUSE",
  INSTRUMENT: "INSTRUMENT",
  INVENTORY: "INVENTORY",
  INCIDENT: "INCIDENT",
  MAINTENANCE: "MAINTENANCE",
  SYSTEM_CONFIG: "SYSTEM_CONFIG",
};

/**
 * Get all available audit log actions
 */
export const getAvailableAuditActions = () => {
  return Object.values(AUDIT_LOG_ACTIONS);
};

/**
 * Get all available entity types
 */
export const getAvailableEntityTypes = () => {
  return Object.values(AUDIT_LOG_ENTITY_TYPES);
};

/**
 * Audit log filter defaults
 */
export const AUDIT_FILTER_DEFAULTS = {
  action: "",
  userEmail: "",
  entityType: "",
  roleName: "",
};