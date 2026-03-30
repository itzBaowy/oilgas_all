import { GetNotifications } from "@/services/System/notificationService";
import { useQuery } from "@tanstack/react-query";

export const useGetNotification = (params) => {
  return useQuery({
    queryKey: ["notifications", params],
    queryFn: async () => {
      try {
        const res = await GetNotifications(params);
        return res.data.data;
      } catch (error) {
        throw error.response.data.message;
      }
    },
  });
};
