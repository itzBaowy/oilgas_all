import { useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { useUserStore } from "@/store/UserStore";
import { scanViolationsService } from "@/services/Admin/ThresholdService";
import { router } from "@/routes/route";

const REALTIME_ALERTS_PATH = "/realtime-alerts";

/**
 * useInitialViolationScan
 *
 * Khi user đã đăng nhập và mở web lần đầu:
 *   1. Gọi GET /api/system-config/scan (read-only, không tạo incident)
 *   2. Nếu có vi phạm → hiển thị Toast warning + Deep Link tới Real-time Alerts
 *   3. Chỉ chạy MỘT lần duy nhất per session (staleTime: Infinity)
 */
export const useInitialViolationScan = () => {
  const user = useUserStore((s) => s.user);
  const userRole = user?.role?.toLowerCase();

  const showToast = useCallback(
    (scanResult) => {
      const { totalViolations, thresholds, violatingIncidents, equipmentViolations } = scanResult;
      if (totalViolations === 0) return;

      const incidentCount = violatingIncidents?.length || 0;
      const equipmentCount = equipmentViolations?.length || 0;

      const parts = [];
      if (incidentCount > 0) parts.push(`${incidentCount} active incident(s) exceeding limits`);
      if (equipmentCount > 0) parts.push(`${equipmentCount} equipment reading(s) above threshold`);

      toast.warning("Threshold Violations Detected", {
        description: `${parts.join(", ")}. Limits: P ${thresholds.pressureLimit} psi, T ${thresholds.tempLimit}°C.`,
        duration: 12000,
        action: {
          label: "View Alerts",
          onClick: () => {
            if (userRole) {
              router.navigate(`/${userRole}${REALTIME_ALERTS_PATH}`);
            }
          },
        },
      });
    },
    [userRole]
  );

  useQuery({
    queryKey: ["initial-violation-scan"],
    queryFn: async () => {
      const response = await scanViolationsService();
      const data = response.data?.data;
      if (data) showToast(data);
      return data;
    },
    enabled: !!user?.id,
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
  });
};
