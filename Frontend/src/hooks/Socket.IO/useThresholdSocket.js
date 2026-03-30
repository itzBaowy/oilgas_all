/**
 * THRESHOLD SOCKET LISTENER
 *
 * Lắng nghe event "threshold_updated" từ Backend sau khi Admin thay đổi cấu hình ngưỡng.
 * Backend flow (fire-and-forget):
 *   1. Admin PUT /api/system-config → lưu DB → trả 200 ngay
 *   2. Background: quét incidents vi phạm ngưỡng mới
 *   3. Emit socket "threshold_updated" { violationCount, violations[], newThresholds }
 *
 * Frontend flow (hook này):
 *   - Nhận event → hiển thị Toast notification
 *   - Nếu có vi phạm → Toast cảnh báo dạng clickable (Deep Link → Real-time Alerts)
 *   - Invalidate React Query cache để UI tự cập nhật
 *
 * Lưu ý: Hook này chạy ở App.jsx (ngoài RouterProvider), nên dùng
 * router.navigate() thay vì useNavigate() để tránh lỗi context.
 */

import { useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useSocket } from "./useSocket";
import { useUserStore } from "@/store/UserStore";
import { router } from "@/routes/route";
import { incidentKeys } from "@/hooks/SupervisorHooks/useIncident";
import { thresholdKeys } from "@/hooks/AdminHooks/useThreshold";

const REALTIME_ALERTS_PATH = "/realtime-alerts";

export const useThresholdSocket = () => {
  const queryClient = useQueryClient();
  const user = useUserStore((s) => s.user);
  const userRole = user?.role?.toLowerCase();

  const handleThresholdUpdated = useCallback(
    (payload) => {
      const { violationCount, updatedBy, newThresholds } = payload;

      // ── 1. Invalidate cache để mọi query tự refetch ──────────────────────
      queryClient.invalidateQueries({ queryKey: incidentKeys.all });
      queryClient.invalidateQueries({ queryKey: incidentKeys.activeAlerts });
      queryClient.invalidateQueries({ queryKey: thresholdKeys.all });

      // ── 2. Hiển thị Toast phù hợp ────────────────────────────────────────
      if (violationCount > 0) {
        // TRƯỜNG HỢP 2: Có thiết bị vượt ngưỡng → Toast Warning + Deep Link
        toast.warning("⚠️ Threshold Updated — Violations Detected", {
          description: `Updated by ${updatedBy}. WARNING: ${violationCount} active incident(s) exceed new limits (P: ${newThresholds.pressureLimit} psi, T: ${newThresholds.tempLimit}°C).`,
          duration: 10000,
          action: {
            label: "View Alerts →",
            onClick: () => {
              // Deep Link: Navigate đến trang Real-time Alerts
              router.navigate(`/${userRole}${REALTIME_ALERTS_PATH}`);

              // Force refetch ngay lập tức (không chờ staleTime)
              queryClient.invalidateQueries({
                queryKey: incidentKeys.activeAlerts,
              });
            },
          },
        });
      } else {
        // TRƯỜNG HỢP 1: An toàn → Toast Info
        toast.success("✅ Threshold Updated", {
          description: `Updated by ${updatedBy}. All active incidents are within safe limits (P: ${newThresholds.pressureLimit} psi, T: ${newThresholds.tempLimit}°C).`,
          duration: 5000,
        });
      }
    },
    [queryClient, userRole]
  );

  // Đăng ký socket listener — tự cleanup khi unmount
  useSocket(!!user?.id, {
    threshold_updated: handleThresholdUpdated,
  });
};
