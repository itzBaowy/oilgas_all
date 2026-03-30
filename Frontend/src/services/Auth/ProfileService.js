import api from "../../configs/axiosConfig";

export const updateAvatarService = (payload) => {
  return api.post("/api/users/avatar-cloud", payload, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};

export const updateProfileService = (payload) => {
  return api.patch("/api/users/profile", payload);
}