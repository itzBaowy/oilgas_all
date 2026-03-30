import React from "react";
import { RouterProvider } from "react-router";
import { router } from "./routes/route";
import { useUserStore } from "./store/UserStore";
import { useAuthSocket } from "./hooks/Socket.IO/useAuthSocket";
import { useSocketStore } from "./store/AppStore";
import { useNotiSocket } from "./hooks/Socket.IO/useNotiSocket";
import { useEquipmentStatusSocket } from "./hooks/Socket.IO/useEquipmentStatusSocket";
import useSecretCode from "./pages/TestFeature/useTest";
import { useBackgroundMusic } from "./hooks/useBackgroundMusic";
/* [THRESHOLD_SCAN_DISABLED] ─────────────────────────────────────────────────
 * Tạm tắt: Socket listener + initial scan cho threshold violations.
 * Khi bật lại: bỏ comment 2 dòng import bên dưới + bỏ comment 2 lời gọi hook
 * useThresholdSocket() và useInitialViolationScan() trong function App().
 * ──────────────────────────────────────────────────────────────────────────── */
// import { useThresholdSocket } from "./hooks/Socket.IO/useThresholdSocket";
// import { useInitialViolationScan } from "./hooks/useInitialViolationScan";
import { Toaster } from "sonner";
import HeartBurst from "./Effects/tHearthBurst";
import { GlobalCallProvider } from "./context/GlobalCallContext";
import GlobalCallManager from "./components/chat/GlobalCallManager";

export default function App() {
  // ================= BACKGROUND MUSIC =================
  useBackgroundMusic("/bg-music.mp3");

  // ================= THEME =================



  // ================= SOCKET =================
  const user = useUserStore.getState().user;
  const setDisconnect = useSocketStore.getState().setDisconnect;

  const { disconnect } = useAuthSocket(
    user?.id,
    localStorage.getItem("deviceId"),
  );

  setDisconnect(disconnect);

  useNotiSocket(user?.id);
  useEquipmentStatusSocket(user?.id);
///////////////////////////////////////////////////////////////////////////////////////
// ĐỪNG ĐỤNG VÀO ĐÂY KHÔNG LỖI Á!!!!!!
  useSecretCode([
    {
      sequence: ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", " "],
      onMatch: () => router.navigate("/sys/ui-check"),
    },
    {
      sequence: ["ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", " "],
      onMatch: () => router.navigate("/sys/input-test"),
    },
  ]);
///////////////////////////////////////////////////////////////////////////////////////
  return (
    <>

      <HeartBurst />
      <GlobalCallProvider>
        <RouterProvider router={router} />
        <GlobalCallManager />
      </GlobalCallProvider>
      <Toaster position="top-center" />
    </>
  );
}