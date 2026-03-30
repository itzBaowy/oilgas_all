import api from "../../configs/axiosConfig";

export const getRolesService = (params) => {
  return api.get("/api/roles", { params });
};

export const getRoleByIdService = (roleId) => {
  return api.get(`/api/roles/${roleId}`);
};

export const createRoleService = (data) => {
  return api.post("/api/roles", data);
};

export const updateRoleService = ({ roleId, data }) => {
  return api.put(`/api/roles/${roleId}`, data);
};

export const deleteRoleService = (roleId) => {
  return api.delete(`/api/roles/${roleId}`);
};

export const addPermissionsToRoleService = ({ roleId, permissions }) => {
  return api.post(`/api/roles/${roleId}/permissions`, { permissions });
};

export const removePermissionsFromRoleService = ({ roleId, permissions }) => {
  return api.delete(`/api/roles/${roleId}/permissions`, { data: { permissions } });
};

export const updateRolePermissionsService = ({ roleId, permissions }) => {
  return api.put(`/api/roles/${roleId}/permissions`, { permissions });
};
