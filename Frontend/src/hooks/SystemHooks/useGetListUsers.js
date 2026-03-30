import { GetListUsersByEmail } from "@/services/Auth/UserService";
import { useQuery } from "@tanstack/react-query";

export const useGetListUsers = (params) => {
  return useQuery({
    queryKey: ["ListUsers", params],
    queryFn: async () => {
      const res = await GetListUsersByEmail(params);
      return res.data.data;
    },
    enabled: !!params.email,
  });
};
