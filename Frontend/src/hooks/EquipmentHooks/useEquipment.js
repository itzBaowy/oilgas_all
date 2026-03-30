/**
 * EQUIPMENT HOOKS - PRODUCTION
 * 
 * Pure API integration for Equipment module.
 * Uses Service Layer for API calls.
 * 
 * Lockdown status is computed server-side and included in equipment responses.
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  GetEquipmentsService,
  GetEquipmentByIdService,
  GetEquipmentByInstrumentIdService,
  CreateEquipmentService,
  UpdateEquipmentService,
  DeleteEquipmentService,
  GetMaintenanceHistoryService,
  GetAllMaintenanceHistoryService,
  GetEquipmentTypesService,
  GetEquipmentStatusesService,
  GetEngineersService,
  AssignEngineerService,
  RemoveEngineerAssignmentService,
  ScheduleMaintenanceService,
  GetMaintenanceTypesService,
  UpdateMaintenanceStatusService,
  SimulateFaultEquipmentService,
} from "../../services/Equipment/EquipmentService";

// Định nghĩa query keys cho quản lý cache
const equipmentKeys = {
  all: ["equipments"],
  list: (params) => ["equipments", "list", params],
  detail: (id) => ["equipments", "detail", id],
  byInstrument: (instrumentId) => ["equipments", "by-instrument", instrumentId],
  types: ["equipments", "types"],
  statuses: ["equipments", "statuses"],
  maintenanceHistory: (equipmentId) => ["maintenance-history", equipmentId],
  allMaintenanceHistory: (params) => ["maintenance-history", "all", params],
};

// Lấy danh sách thiết bị có phân trang và trạng thái lockdown
export const useGetEquipments = (params = {}) => {
  return useQuery({
    queryKey: equipmentKeys.list(params),
    queryFn: async () => {
      const response = await GetEquipmentsService(params);
      return response.data;
    },
  });
};

// Lấy chi tiết thiết bị theo ID kèm trạng thái lockdown
export const useGetEquipmentById = (equipmentId) => {
  return useQuery({
    queryKey: equipmentKeys.detail(equipmentId),
    queryFn: async () => {
      const response = await GetEquipmentByIdService(equipmentId);
      const equipment = response.data.data;
      return {
        data: equipment ? { ...equipment, id: equipment.equipmentId } : null,
      };
    },
    enabled: !!equipmentId,
  });
};

// Lấy thiết bị theo instrument ID
export const useGetEquipmentByInstrumentId = (instrumentId) => {
  return useQuery({
    queryKey: equipmentKeys.byInstrument(instrumentId),
    queryFn: async () => {
      const response = await GetEquipmentByInstrumentIdService(instrumentId);
      return response.data;
    },
    enabled: !!instrumentId,
  });
};

// Tạo thiết bị mới
export const useCreateEquipment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload) => {
      const response = await CreateEquipmentService(payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: equipmentKeys.all });
    },
  });
};

// Cập nhật thông tin thiết bị
export const useUpdateEquipment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ equipmentId, payload }) => {
      const response = await UpdateEquipmentService(equipmentId, payload);
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: equipmentKeys.all });
      queryClient.invalidateQueries({ queryKey: equipmentKeys.detail(variables.equipmentId) });
    },
  });
};

// Xóa thiết bị
export const useDeleteEquipment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (equipmentId) => {
      const response = await DeleteEquipmentService(equipmentId);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: equipmentKeys.all });
    },
  });
};

// Lấy lịch sử bảo trì của một thiết bị
export const useGetMaintenanceHistory = (equipmentId) => {
  return useQuery({
    queryKey: equipmentKeys.maintenanceHistory(equipmentId),
    queryFn: async () => {
      const response = await GetMaintenanceHistoryService(equipmentId);
      return response.data;
    },
    enabled: !!equipmentId,
  });
};

// Lấy toàn bộ lịch sử bảo trì có bộ lọc
export const useGetAllMaintenanceHistory = (params = {}) => {
  return useQuery({
    queryKey: equipmentKeys.allMaintenanceHistory(params),
    queryFn: async () => {
      const response = await GetAllMaintenanceHistoryService(params);
      return response.data;
    },
  });
};

// Lấy danh sách loại thiết bị cho dropdown
export const useGetEquipmentTypes = () => {
  return useQuery({
    queryKey: equipmentKeys.types,
    queryFn: async () => {
      const response = await GetEquipmentTypesService();
      return response.data;
    },
    staleTime: 30 * 60 * 1000,
  });
};

// Lấy danh sách trạng thái thiết bị cho dropdown
export const useGetEquipmentStatuses = () => {
  return useQuery({
    queryKey: equipmentKeys.statuses,
    queryFn: async () => {
      const response = await GetEquipmentStatusesService();
      return { data: response.data.data };
    },
    staleTime: 30 * 60 * 1000,
  });
};

// ==================== ENGINEER ASSIGNMENT HOOKS ====================

/**
 * Get engineers for assign dropdown
 */
export const useGetEngineers = () => {
  return useQuery({
    queryKey: ["Engineers"],
    queryFn: () => GetEngineersService(),
  });
};

/**
 * Assign engineer to equipment
 */
export const useAssignEngineer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["AssignEquipmentEngineer"],
    mutationFn: ({ equipmentId, engineerId, role }) =>
      AssignEngineerService(equipmentId, engineerId, role),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: equipmentKeys.all });
      queryClient.invalidateQueries({ queryKey: equipmentKeys.detail(variables.equipmentId) });
    },
  });
};

/**
 * Remove engineer assignment from equipment
 */
export const useRemoveEngineerAssignment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["RemoveEquipmentEngineerAssignment"],
    mutationFn: ({ equipmentId, engineerId }) =>
      RemoveEngineerAssignmentService(equipmentId, engineerId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: equipmentKeys.all });
      queryClient.invalidateQueries({ queryKey: equipmentKeys.detail(variables.equipmentId) });
    },
  });
};

// ==================== MAINTENANCE SCHEDULE HOOKS ====================

/**
 * Schedule maintenance for equipment
 */
export const useScheduleMaintenance = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["ScheduleMaintenance"],
    mutationFn: async ({ equipmentId, payload }) => {
      const response = await ScheduleMaintenanceService(equipmentId, payload);
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: equipmentKeys.all });
      queryClient.invalidateQueries({
        queryKey: equipmentKeys.maintenanceHistory(variables.equipmentId),
      });
      queryClient.invalidateQueries({
        queryKey: equipmentKeys.allMaintenanceHistory({}),
      });
    },
  });
};

/**
 * Get maintenance types for dropdown
 */
export const useGetMaintenanceTypes = () => {
  return useQuery({
    queryKey: ["maintenance-types"],
    queryFn: async () => {
      const response = await GetMaintenanceTypesService();
      return response.data;
    },
    staleTime: 30 * 60 * 1000,
  });
};

/**
 * Update maintenance status (state machine transitions)
 */
export const useUpdateMaintenanceStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["UpdateMaintenanceStatus"],
    mutationFn: async ({ id, payload }) => {
      const response = await UpdateMaintenanceStatusService(id, payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: equipmentKeys.all });
      queryClient.invalidateQueries({ queryKey: ["maintenance-history"] });
    },
  });
};

/**
 * Simulate equipment fault — injects sensor readings and creates incidents if thresholds exceeded.
 */
export const useSimulateFaultEquipment = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["SimulateEquipmentFault"],
    mutationFn: async ({ equipmentId, payload }) => {
      const response = await SimulateFaultEquipmentService(equipmentId, payload);
      return response.data;
    },
    onSuccess: (_, variables) => {
      // Refresh equipment list/detail and incident caches after fault simulation
      queryClient.invalidateQueries({ queryKey: equipmentKeys.all });
      queryClient.invalidateQueries({ queryKey: equipmentKeys.detail(variables.equipmentId) });
      queryClient.invalidateQueries({ queryKey: ["incidents"] });
    },
  });
};

export default {
  useGetEquipments,
  useGetEquipmentById,
  useGetEquipmentByInstrumentId,
  useCreateEquipment,
  useUpdateEquipment,
  useDeleteEquipment,
  useGetMaintenanceHistory,
  useGetAllMaintenanceHistory,
  useGetEquipmentTypes,
  useGetEquipmentStatuses,
  useGetEngineers,
  useAssignEngineer,
  useRemoveEngineerAssignment,
  useScheduleMaintenance,
  useGetMaintenanceTypes,
  useUpdateMaintenanceStatus,
  useSimulateFaultEquipment,
};
