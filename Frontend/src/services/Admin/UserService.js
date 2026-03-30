import api from "../../configs/axiosConfig";

export const GetUsersService = (params) => {
  return api.get("/api/users", { params });
};

export const CreateUsersService = (data) => {
  return api.post("/api/users", data);
};

export const UpdateUsersService = (userId, data) => {
  return api.put(`/api/users/${userId}`, data);
};

export const DeleteUsersService = (userId) => {
  return api.delete(`/api/users/${userId}`);
};