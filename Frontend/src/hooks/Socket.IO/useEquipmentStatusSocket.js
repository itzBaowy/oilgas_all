import { useQueryClient } from "@tanstack/react-query";
import { useSocket } from "./useSocket";

export const useEquipmentStatusSocket = (userId) => {
  const queryClient = useQueryClient();

  useSocket(!!userId, {
    "simulator:incident_created": () => {
      // Fault simulation can lock both instrument and equipment.
      // Invalidate related caches so Equipment General reflects new status immediately.
      queryClient.invalidateQueries({ queryKey: ["equipments"] });
      queryClient.invalidateQueries({ queryKey: ["Instruments"] });
      queryClient.invalidateQueries({ queryKey: ["instruments"] });
      queryClient.invalidateQueries({ queryKey: ["Instrument"] });
      queryClient.invalidateQueries({ queryKey: ["incidents"] });
    },
  });
};
