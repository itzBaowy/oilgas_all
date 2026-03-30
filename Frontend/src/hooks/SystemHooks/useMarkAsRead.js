import { MarkAsRead } from "@/services/System/notificationService";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useMarkAsRead = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["mark-as-read"],
    mutationFn: async (notificationId) => {
      try {
        await MarkAsRead(notificationId);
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
