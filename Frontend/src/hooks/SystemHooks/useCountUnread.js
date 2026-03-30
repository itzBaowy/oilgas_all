import { CountUnreadNotification } from "@/services/System/notificationService";
import { useQuery } from "@tanstack/react-query";

export const CountUnreadNotifications = (userId) => {
  return useQuery({
    queryKey: ["Unread-notifications", userId],
    queryFn: async () => {
      try {
        const res = await CountUnreadNotification();

        return res.data.data.unreadCount;
      } catch (error) {
        throw error.response.data.message;
      }
    },
    enabled: !!userId,
  });
};
