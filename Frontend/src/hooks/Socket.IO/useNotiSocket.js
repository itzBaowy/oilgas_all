import {
  useNotificationSignalStore,
  useNotificationStore,
} from "@/store/NotificationStore";
import { useSocket } from "./useSocket";
import { toast } from "sonner";
import { formatFullDateTime } from "@/utils/FormatFullDateTime";

export const useNotiSocket = (userId) => {
  const triggerRefresh = useNotificationSignalStore((s) => s.triggerRefresh);
  const addRealtimeNoti = useNotificationStore((s) => s.addRealtimeNoti);
  const setOpenNotifications = useNotificationStore(
    (s) => s.setOpenNotifications,
  );

  useSocket(!!userId, {
    new_notification: (data) => {
      // Validate data before processing
      if (!data) {
        console.warn("Invalid notification data received");
        return;
      }

      const date = formatFullDateTime(data.createdAt);
      
      toast.info("New message", {
        description: date,
        action: {
          label: "View",
          onClick: () => setOpenNotifications(true),
        },
      });

      addRealtimeNoti({
        ...data,
        isRealtime: true,
      });

      triggerRefresh();
    },
  });
};
