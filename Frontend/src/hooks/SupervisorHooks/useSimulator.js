import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useCallback } from "react";
import { socket } from "@/socket";
import { simulatePumpService } from "@/services/Supervisor/SimulatorService";
import { useNotification } from "@/components/common/NotificationStack";
import { SIMULATOR_MESSAGES } from "@/messages/toastConstants";
import { incidentKeys } from "@/hooks/SupervisorHooks/useIncident";
import { OIL_TRANSACTION_KEYS } from "@/hooks/SupervisorHooks/useOilTransaction";

// ─── Query Keys ───────────────────────────────────────────────────────────────
export const SIMULATOR_KEYS = {
  all: ["simulator"],
};

export const useSimulatePump = () => {
  const queryClient = useQueryClient();
  const { showError, showWarning } = useNotification();

  return useMutation({
    mutationFn: async (payload) => {
      const apiPayload = {
        instrument_id: payload.instrumentId,
        equipment_id: payload.equipmentId,
        pump_volume: payload.pumpVolume,
        sensor_pressure: payload.sensorPressure ?? null,
        sensor_temperature: payload.sensorTemperature ?? null,
        sensor_pump_rate: payload.sensorPumpRate ?? null,
      };
      const response = await simulatePumpService(apiPayload);
      return response.data?.data;
    },
    onSuccess: (data) => {
      // Invalidate queries để các page khác tự refetch
      queryClient.invalidateQueries({ queryKey: OIL_TRANSACTION_KEYS.all });
      queryClient.invalidateQueries({ queryKey: incidentKeys.all });
      queryClient.invalidateQueries({ queryKey: incidentKeys.activeAlerts });
      queryClient.invalidateQueries({ queryKey: ["Instruments"] });
      queryClient.invalidateQueries({ queryKey: ["instrument  s"] });
      queryClient.invalidateQueries({ queryKey: ["Instrument"] });

      const check = data?.thresholdCheck;
      const incidentsCreated = check?.incidentsCreated ?? 0;
      const alertLevel = data?.instrument?.alertLevel ?? "NORMAL";

      if (incidentsCreated > 0) {
        // Có vi phạm ngưỡng → cảnh báo + deep link
        showWarning(
          SIMULATOR_MESSAGES.PUMP.THRESHOLD_VIOLATED.title,
          `${incidentsCreated} incident(s) created for ${data?.instrument?.name}. Check Action Approval for assignment.`
        );
      } else if (alertLevel === "CRITICAL") {
        showError(
          SIMULATOR_MESSAGES.PUMP.TANK_FULL.title,
          `Tank at ${data?.instrument?.percentage}%. Dispatch oil to warehouse.`
        );
      }
    },
    onError: (error) => {
      const message =
        error?.response?.data?.message ||
        SIMULATOR_MESSAGES.PUMP.ERROR.message;
      showError(SIMULATOR_MESSAGES.PUMP.ERROR.title, message);
    },
  });
};

export const useSimulatorSocket = (enabled, { onTankUpdate, onIncidentCreated, onAutoExtractStopped } = {}) => {
  const queryClient = useQueryClient();

  const handleTankUpdate = useCallback(
    (data) => {
      if (onTankUpdate) onTankUpdate(data);
      queryClient.invalidateQueries({ queryKey: ["Instruments"] });
      queryClient.invalidateQueries({ queryKey: ["instruments"] });
      queryClient.invalidateQueries({ queryKey: OIL_TRANSACTION_KEYS.summary() });
    },
    [queryClient, onTankUpdate]
  );

  const handleIncidentCreated = useCallback(
    (data) => {
      queryClient.invalidateQueries({ queryKey: incidentKeys.all });
      queryClient.invalidateQueries({ queryKey: incidentKeys.activeAlerts });
      queryClient.invalidateQueries({ queryKey: ["Instruments"] });
      queryClient.invalidateQueries({ queryKey: ["Instrument"] }); // detail query key
      if (onIncidentCreated) onIncidentCreated(data);
    },
    [queryClient, onIncidentCreated]
  );

  const handleAutoExtractStopped = useCallback(
    (data) => {
      // Engine stopped a pump — tell simulator UI to stop its loop too
      if (onAutoExtractStopped) onAutoExtractStopped(data);
    },
    [onAutoExtractStopped]
  );

  useEffect(() => {
    if (!enabled) return;

    if (!socket.connected) socket.connect();

    socket.on("simulator:tank_update", handleTankUpdate);
    socket.on("simulator:incident_created", handleIncidentCreated);
    socket.on("oil:auto_extract_stopped", handleAutoExtractStopped);

    return () => {
      socket.off("simulator:tank_update", handleTankUpdate);
      socket.off("simulator:incident_created", handleIncidentCreated);
      socket.off("oil:auto_extract_stopped", handleAutoExtractStopped);
    };
  }, [enabled, handleTankUpdate, handleIncidentCreated, handleAutoExtractStopped]);
};
