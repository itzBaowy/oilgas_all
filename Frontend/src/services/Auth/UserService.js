import api from "../../configs/axiosConfig";

export const getUserInfo = () => {
  return api.get("/api/auth/get-info");
};

export const GetListUsersByEmail = ({ page = 1, pageSize = 3, email }) => {
  return api.get("/api/users", {
    params: {
      page,
      pageSize,
      filters: JSON.stringify({ email }),
    },
  });
};
