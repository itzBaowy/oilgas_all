import api from "../../configs/axiosConfig";

export const extractOilService = (payload = {}) => {
  return api.post("/api/oil-transactions/extract", payload);
};

export const dispatchOilService = (payload = {}) => {
  return api.post("/api/oil-transactions/dispatch", payload);
};

export const transferOilService = (payload = {}) => {
  return api.post("/api/oil-transactions/transfer", payload);
};

export const getOilTransactionsService = (params = {}) => {
  return api.get("/api/oil-transactions", { params });
};

export const getOilSummaryService = () => {
  return api.get("/api/oil-transactions/summary");
};

export const getOilTransactionByIdService = (id) => {
  return api.get(`/api/oil-transactions/${id}`);
};

// ===== OIL PUMP ASSIGNMENT =====

export const getUnassignedOilPumpsService = () => {
  return api.get("/api/oil-transactions/pumps/unassigned");
};

export const getInstrumentsWithoutOilPumpService = () => {
  return api.get("/api/oil-transactions/instruments/without-pump");
};

export const assignOilPumpService = (payload) => {
  return api.post("/api/oil-transactions/pumps/assign", payload);
};

export const unassignOilPumpService = (id) => {
  return api.patch(`/api/oil-transactions/pumps/${id}/unassign`);
};

// ===== AUTO-EXTRACT =====

export const startAutoExtractService = (payload) => {
  return api.post("/api/oil-transactions/auto-extract/start", payload);
};

export const stopAutoExtractService = (payload) => {
  return api.post("/api/oil-transactions/auto-extract/stop", payload);
};

export const getAutoExtractStatusService = (instrumentId) => {
  return api.get(`/api/oil-transactions/auto-extract/status/${instrumentId}`);
};
