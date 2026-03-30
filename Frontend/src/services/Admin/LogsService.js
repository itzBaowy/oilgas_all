import api from "../../configs/axiosConfig";

export const getApiLogsService = (params) => {
  return api.get("/api/logs", { params });
};

export const getAuditLogsService = (params) => {
  return api.get("/api/audit-logs", { params });
};

export const exportApiLogsPdfService = (params) => {
  return api.get("/api/logs/export/pdf", {
    params,
    responseType: "blob",
  });
};

export const exportApiLogsCsvService = (params) => {
  return api.get("/api/logs/export/csv", {
    params,
    responseType: "blob",
  });
};

export const exportAuditLogsPdfService = (params) => {
  return api.get("/api/audit-logs/export/pdf", {
    params,
    responseType: "blob",
  });
};

export const exportAuditLogsCsvService = (params) => {
  return api.get("/api/audit-logs/export/csv", {
    params,
    responseType: "blob",
  });
};
