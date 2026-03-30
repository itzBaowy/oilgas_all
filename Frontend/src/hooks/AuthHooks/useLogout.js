import { useQueryClient } from "@tanstack/react-query";
import { LogOut } from "@/services/Auth/AuthService";
import { useSocketStore } from "@/store/AppStore";
import { useUserStore } from "@/store/UserStore";
import {
  useNotificationStore,
  useNotificationSignalStore,
} from "@/store/NotificationStore";
import { useNotification } from "@/components/common/NotificationStack";
import { AUTH_MESSAGES } from "@/messages/toastConstants";

export const useLogout = () => {
  const queryClient = useQueryClient();
  const { showError } = useNotification();

  const handleLogout = async () => {
    try {
      await LogOut();
    } catch (error) {
      const errMsg = error || AUTH_MESSAGES.LOGOUT.FAILED.message;
      showError(AUTH_MESSAGES.LOGOUT.FAILED.title, errMsg);
      console.error("Logout API failed", error);
    } finally {
      useUserStore.getState().clearUser();
      useNotificationStore.getState().clearAllRealTimeNoti();
      useNotificationSignalStore.getState().resetSignal();
      useSocketStore.getState().disconnect();

      queryClient.clear();
    }
  };

  return handleLogout;
};
