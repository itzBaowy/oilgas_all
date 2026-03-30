import api from "../../configs/axiosConfig";

export const getInventoryService = (params = {}) => {
  return api.get("/api/inventory", { params });
}

export const dispatchInventoryService = (payload = {}) => {
  return api.post("/api/inventory/dispatch", payload);
}

export const receiveInventoryService = (payload = {}) => {
  return api.post("/api/inventory/receive", payload);
}

export const getInventoryServiceById = (inventoryId) => {
  return api.get(`/api/inventory/${inventoryId}`);
}

export const getInventoryLedgerService = (params = {}) => {
  return api.get("/api/inventory/ledger/history", { params });
}

