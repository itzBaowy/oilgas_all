import { DeleteNotification } from "@/services/System/notificationService";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useDeleteNotification = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["DeleteNotification"],
    mutationFn: async (id) => {
      try {
        await DeleteNotification({ notificationId: id });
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
