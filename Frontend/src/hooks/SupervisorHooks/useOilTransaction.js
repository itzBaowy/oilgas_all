import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { socket } from "@/socket";
import {
  extractOilService,
  dispatchOilService,
  transferOilService,
  getOilTransactionsService,
  getOilSummaryService,
  getOilTransactionByIdService,
  getUnassignedOilPumpsService,
  getInstrumentsWithoutOilPumpService,
  assignOilPumpService,
  unassignOilPumpService,
  startAutoExtractService,
  stopAutoExtractService,
  getAutoExtractStatusService,
} from "../../services/Supervisor/OilTransactionService";
import { useNotification } from "@/components/common/NotificationStack";

// Query Keys
export const OIL_TRANSACTION_KEYS = {
  all: ["oilTransactions"],
  lists: () => [...OIL_TRANSACTION_KEYS.all, "list"],
  list: (filters) => [...OIL_TRANSACTION_KEYS.lists(), filters],
  summary: () => [...OIL_TRANSACTION_KEYS.all, "summary"],
  details: () => [...OIL_TRANSACTION_KEYS.all, "detail"],
  detail: (id) => [...OIL_TRANSACTION_KEYS.details(), id],
  unassignedPumps: () => [...OIL_TRANSACTION_KEYS.all, "unassignedPumps"],
  instrumentsWithoutPump: () => [...OIL_TRANSACTION_KEYS.all, "instrumentsWithoutPump"],
};

// ===== QUERIES =====

export const useGetOilTransactions = (params = {}) => {
  return useQuery({
    queryKey: OIL_TRANSACTION_KEYS.list(params),
    queryFn: async () => {
      const response = await getOilTransactionsService(params);
      return response.data;
    },
  });
};

export const useGetOilSummary = () => {
  return useQuery({
    queryKey: OIL_TRANSACTION_KEYS.summary(),
    queryFn: async () => {
      const response = await getOilSummaryService();
      return response.data;
    },
  });
};

export const useGetOilTransactionById = (id) => {
  return useQuery({
    queryKey: OIL_TRANSACTION_KEYS.detail(id),
    queryFn: async () => {
      const response = await getOilTransactionByIdService(id);
      return response.data;
    },
    enabled: !!id,
  });
};

// ===== MUTATIONS =====

export const useExtractOil = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: async (payload) => {
      const apiPayload = {
        instrument_id: payload.instrumentId,
        equipment_id: payload.equipmentId,
      };
      const response = await extractOilService(apiPayload);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: OIL_TRANSACTION_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ["instruments"] });

      const extraction = data?.data?.extraction;
      const alertLevel = extraction?.alertLevel || "NORMAL";
      const pct = extraction?.percentage || 0;

      if (alertLevel === "CRITICAL") {
        showError(
          "🚨 Oil Tank Full",
          `Tank is at ${pct}%. Extraction stopped. Dispatch oil now!`
        );
      } else if (alertLevel === "HIGH") {
        showSuccess(
          "⚠️ Oil Extracted - Tank Almost Full",
          `Extracted ${extraction?.extracted} liters. Tank at ${pct}%.`
        );
      } else if (alertLevel === "WARNING") {
        showSuccess(
          "🟡 Oil Extracted - Warning",
          `Extracted ${extraction?.extracted} liters. Tank at ${pct}%.`
        );
      } else {
        showSuccess(
          "Oil Extracted",
          `Extracted ${extraction?.extracted} liters. Tank at ${pct}%.`
        );
      }
    },
    onError: (error) => {
      const errorMessage =
        error?.response?.data?.message || "Failed to extract oil. Please try again.";
      showError("Extraction Failed", errorMessage);
    },
  });
};

export const useDispatchOil = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: async (payload) => {
      const apiPayload = {
        instrument_id: payload.instrumentId,
        warehouse_id: payload.warehouseId,
        quantity: payload.quantity,
        transport_method: payload.transportMethod,
        note: payload.note,
      };
      const response = await dispatchOilService(apiPayload);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: OIL_TRANSACTION_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ["instruments"] });
      queryClient.invalidateQueries({ queryKey: ["warehouses"] });

      const tx = data?.data?.transaction;
      showSuccess(
        "Oil Dispatched",
        `Successfully dispatched ${tx?.quantity || ""} liters to warehouse.`
      );
    },
    onError: (error) => {
      const errorMessage =
        error?.response?.data?.message || "Failed to dispatch oil. Please try again.";
      showError("Dispatch Failed", errorMessage);
    },
  });
};

export const useTransferOil = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: async (payload) => {
      const apiPayload = {
        from_warehouse_id: payload.fromWarehouseId,
        to_warehouse_id: payload.toWarehouseId,
        quantity: payload.quantity,
        oil_type: payload.oilType,
        transport_method: payload.transportMethod,
        note: payload.note,
      };
      const response = await transferOilService(apiPayload);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: OIL_TRANSACTION_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ["warehouses"] });

      const tx = data?.data?.transaction;
      showSuccess(
        "Oil Transferred",
        `Successfully transferred ${tx?.quantity || ""} liters between warehouses.`
      );
    },
    onError: (error) => {
      const errorMessage =
        error?.response?.data?.message || "Failed to transfer oil. Please try again.";
      showError("Transfer Failed", errorMessage);
    },
  });
};

// ===== OIL PUMP ASSIGNMENT =====

export const useGetUnassignedOilPumps = () => {
  return useQuery({
    queryKey: OIL_TRANSACTION_KEYS.unassignedPumps(),
    queryFn: async () => {
      const response = await getUnassignedOilPumpsService();
      return response.data;
    },
  });
};

export const useGetInstrumentsWithoutOilPump = () => {
  return useQuery({
    queryKey: OIL_TRANSACTION_KEYS.instrumentsWithoutPump(),
    queryFn: async () => {
      const response = await getInstrumentsWithoutOilPumpService();
      return response.data;
    },
  });
};

export const useAssignOilPump = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: async (payload) => {
      const apiPayload = {
        equipment_id: payload.equipmentId,
        instrument_id: payload.instrumentId,
      };
      const response = await assignOilPumpService(apiPayload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: OIL_TRANSACTION_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ["Instruments"] });
      showSuccess("Oil Pump Assigned", "Oil Pump has been assigned to the instrument successfully.");
    },
    onError: (error) => {
      const errorMessage =
        error?.response?.data?.message || "Failed to assign oil pump. Please try again.";
      showError("Assign Failed", errorMessage);
    },
  });
};

export const useUnassignOilPump = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: async (id) => {
      const response = await unassignOilPumpService(id);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: OIL_TRANSACTION_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ["Instruments"] });
      showSuccess("Oil Pump Unassigned", "Oil Pump has been removed from the instrument.");
    },
    onError: (error) => {
      const errorMessage =
        error?.response?.data?.message || "Failed to unassign oil pump. Please try again.";
      showError("Unassign Failed", errorMessage);
    },
  });
};

// ===== AUTO-EXTRACT =====

export const useGetAutoExtractStatus = (instrumentId) => {
  return useQuery({
    queryKey: [...OIL_TRANSACTION_KEYS.all, "autoExtract", instrumentId],
    queryFn: async () => {
      const response = await getAutoExtractStatusService(instrumentId);
      return response.data;
    },
    enabled: !!instrumentId,
  });
};

export const useStartAutoExtract = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: async (payload) => {
      const apiPayload = {
        equipment_id: payload.equipmentId,
        instrument_id: payload.instrumentId,
      };
      const response = await startAutoExtractService(apiPayload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: OIL_TRANSACTION_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ["instruments"] });
      queryClient.invalidateQueries({ queryKey: ["Instruments"] });
      queryClient.invalidateQueries({ queryKey: ["Instrument"] });
      showSuccess("Auto-Extract Started", "Oil pump is now extracting automatically.");
    },
    onError: (error) => {
      const errorMessage =
        error?.response?.data?.message || "Failed to start auto-extraction.";
      showError("Auto-Extract Failed", errorMessage);
    },
  });
};

export const useStopAutoExtract = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: async (payload) => {
      const apiPayload = { equipment_id: payload.equipmentId };
      const response = await stopAutoExtractService(apiPayload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: OIL_TRANSACTION_KEYS.all });
      queryClient.invalidateQueries({ queryKey: ["instruments"] });
      queryClient.invalidateQueries({ queryKey: ["Instruments"] });
      queryClient.invalidateQueries({ queryKey: ["Instrument"] });
      showSuccess("Auto-Extract Stopped", "Oil pump has stopped automatic extraction.");
    },
    onError: (error) => {
      const errorMessage =
        error?.response?.data?.message || "Failed to stop auto-extraction.";
      showError("Stop Failed", errorMessage);
    },
  });
};

export const useOilVolumeSocket = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    // ── simulator:tank_update ── patch cache directly for instant UI update
    const handleSimulatorTankUpdate = (data) => {
      if (!data?.instrumentId || data.currentOilVolume == null) return;

      // Patch every cached "Instruments" list page that contains this instrument
      queryClient.setQueriesData({ queryKey: ["Instruments"] }, (old) => {
        if (!old) return old;
        // Response shape: { data: { data: { items: [...] } }
        const items = old?.data?.data?.items;
        if (!Array.isArray(items)) return old;
        const updated = items.map((inst) =>
          inst.instrumentId === data.instrumentId
            ? { ...inst, currentOilVolume: data.currentOilVolume }
            : inst
        );
        return {
          ...old,
          data: {
            ...old.data,
            data: { ...old.data.data, items: updated },
          },
        };
      });

      // Also patch the single-instrument detail cache if it's open
      queryClient.setQueriesData({ queryKey: ["Instrument"] }, (old) => {
        if (!old) return old;
        const inst = old?.data?.data;
        if (!inst || inst.instrumentId !== data.instrumentId) return old;
        return {
          ...old,
          data: {
            ...old.data,
            data: { ...inst, currentOilVolume: data.currentOilVolume },
          },
        };
      });
    };

    // ── oil:volume_update ── from autoExtract engine batch tick
    const handleVolumeUpdate = (data) => {
      if (!data?.updates) return;
      // Patch each instrument directly from the update list
      data.updates.forEach((upd) => {
        if (!upd.instrumentId || upd.currentVolume == null) return;
        queryClient.setQueriesData({ queryKey: ["Instruments"] }, (old) => {
          if (!old) return old;
          const items = old?.data?.data?.items;
          if (!Array.isArray(items)) return old;
          const updated = items.map((inst) =>
            inst.instrumentId === upd.instrumentId
              ? { ...inst, currentOilVolume: upd.currentVolume }
              : inst
          );
          return {
            ...old,
            data: { ...old.data, data: { ...old.data.data, items: updated } },
          };
        });
      });
      // Also invalidate summary (dashboard widgets etc.)
      queryClient.invalidateQueries({ queryKey: OIL_TRANSACTION_KEYS.summary() });
    };

    // ── oil:auto_extract_stopped ── invalidate to get fresh status/volume
    const handleAutoExtractStopped = () => {
      queryClient.invalidateQueries({ queryKey: ["Instruments"] });
      queryClient.invalidateQueries({ queryKey: ["Instrument"] });
      queryClient.invalidateQueries({ queryKey: OIL_TRANSACTION_KEYS.all });
    };

    socket.on("simulator:tank_update",    handleSimulatorTankUpdate);
    socket.on("oil:volume_update",        handleVolumeUpdate);
    socket.on("oil:auto_extract_stopped", handleAutoExtractStopped);

    return () => {
      socket.off("simulator:tank_update",    handleSimulatorTankUpdate);
      socket.off("oil:volume_update",        handleVolumeUpdate);
      socket.off("oil:auto_extract_stopped", handleAutoExtractStopped);
    };
  }, [queryClient]);
};
