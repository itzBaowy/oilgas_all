import { SendNotification } from "@/services/System/notificationService";
import { useMutation } from "@tanstack/react-query";

export const useSendNotification = () => {
  return useMutation({
    mutationKey: ["SendNoti"],
    mutationFn: async (params) => {
      await SendNotification(params);
    },
  });
};
