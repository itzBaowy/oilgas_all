import api from "../../configs/axiosConfig";

export const getWarehousesService = (params) =>
  api.get("/api/warehouses", { params });

export const getWarehouseDetailService = (warehouseId) =>
  api.get(`/api/warehouses/${warehouseId}`);

export const createWarehouseService = (payload) =>
  api.post("/api/warehouses", payload);

export const updateWarehouseService = (warehouseId, payload) =>
  api.put(`/api/warehouses/${warehouseId}`, payload);

export const deleteWarehouseService = (warehouseId) => {
    return api.delete(`/api/warehouses/${warehouseId}`);
};