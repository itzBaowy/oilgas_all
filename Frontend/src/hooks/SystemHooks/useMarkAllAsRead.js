import {
  MarkAllARead,
  MarkAsRead,
} from "@/services/System/notificationService";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useMarkAllAsRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["mark-all-as-read"],
    mutationFn: async () => {
      try {
        await MarkAllARead();
      } catch (error) {
        throw error.response.data.message;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["Unread-notifications"] });
    },
  });
};
