import { useEffect } from "react";
import { useSocket } from "./useSocket";
import { useNotification } from "@/components/common/NotificationStack";
import { SOCKET_AUTH_SIGNAL } from "@/const/socket.signal";
import { SOCKET_INITIAL } from "@/messages/socket.io.message";
import { socket } from "@/socket";
import { useLogout } from "../AuthHooks/useLogout";

export const useAuthSocket = (userId, deviceId) => {
  const logout = useLogout();

  const { showWarning } = useNotification();
  const { emit, connected, disconnect } = useSocket(!!userId, {
    force_logout: async (data) => {
      logout();
      showWarning("Security Alert", data.message);
    },
  });

  useEffect(() => {
    if (!connected || !userId || !deviceId) return;

    emit(SOCKET_AUTH_SIGNAL.REGISTER_USER, {
      userId,
      deviceId,
    });

    console.log(SOCKET_INITIAL.SUCCESS_REGISTER);
  }, [connected, userId, deviceId]);

  useEffect(() => {
    if (!userId && socket.connected) {
      socket.disconnect();
      console.log(SOCKET_INITIAL.AUTH_LOST);
    }
  }, [userId]);

  return { disconnect };
};
