/**
 * INSTRUMENT HOOKS
 * 
 * React Query hooks for Instrument module.
 * Uses Service Layer for API calls.
 */

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  GetInstrumentsService,
  GetInstrumentByIdService,
  GetInstrumentTypesService,
  GetInstrumentStatusesService,
  GetLocationsService,
  GetEngineersService,
  CreateInstrumentService,
  UpdateInstrumentService,
  DecommissionInstrumentService,
  AssignEngineerService,
  RemoveEngineerAssignmentService,
  // Maintenance History
  GetInstrumentMaintenanceHistoryService,
  GetInstrumentMaintenanceGroupedService,
  GetInstrumentMaintenanceByIdService,
  GetInstrumentMaintenanceTypesService,
  GetInstrumentMaintenanceStatusesService,
  // Equipment by Instrument
  GetEquipmentByInstrumentIdService,
} from "../../services/Instrument/InstrumentService";

// Query keys for cache management
const instrumentKeys = {
  all: ["Instruments"],
  list: (params) => ["Instruments", params],
  detail: (id) => ["Instrument", id],
  types: ["InstrumentTypes"],
  statuses: ["InstrumentStatuses"],
  locations: ["Locations"],
  engineers: ["Engineers"],
  maintenanceHistory: (params) => ["InstrumentMaintenanceHistory", params],
  maintenanceDetail: (id) => ["InstrumentMaintenance", id],
  equipment: (instrumentId) => ["InstrumentEquipment", instrumentId],
};

// ==================== QUERY HOOKS (READ Operations) ====================
export const useGetInstruments = (params = {}) => {
  return useQuery({
    queryKey: ["Instruments", params],
    queryFn: () => GetInstrumentsService(params),
  });
};

export const useGetInstrumentById = (instrumentId) => {
  return useQuery({
    queryKey: ["Instrument", instrumentId],
    queryFn: () => GetInstrumentByIdService(instrumentId),
    enabled: !!instrumentId,
  });
};

export const useGetInstrumentTypes = () => {
  return useQuery({
    queryKey: ["InstrumentTypes"],
    queryFn: async () => {
      const response = await GetInstrumentTypesService();
      return { data: response.data.data };
    },
    staleTime: 5 * 60 * 1000, // Cache 5 phút
  });
};

export const useGetInstrumentStatuses = () => {
  return useQuery({
    queryKey: ["InstrumentStatuses"],
    queryFn: async () => {
      const response = await GetInstrumentStatusesService();
      return { data: response.data.data };
    },
    staleTime: 5 * 60 * 1000,
  });
};

/**
 * Get locations for dropdown
 */
export const useGetLocations = () => {
  return useQuery({
    queryKey: ["Locations"],
    queryFn: async () => {
      const response = await GetLocationsService();
      return { data: response.data.data };
    },
    staleTime: 5 * 60 * 1000,
  });
};

export const useGetEngineers = () => {
  return useQuery({
    queryKey: ["Engineers"],
    queryFn: () => GetEngineersService(),
  });
};

export const useCreateInstrument = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["CreateInstrument"],
    mutationFn: (payload) => CreateInstrumentService(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: instrumentKeys.all });
    },
  });
};

export const useUpdateInstrument = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["UpdateInstrument"],
    mutationFn: ({ instrumentId, payload }) =>
      UpdateInstrumentService(instrumentId, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: instrumentKeys.all });
      queryClient.invalidateQueries({ queryKey: instrumentKeys.detail(variables.instrumentId) });
    },
  });
};

export const useDecommissionInstrument = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["DecommissionInstrument"],
    mutationFn: ({ instrumentId, reason }) =>
      DecommissionInstrumentService(instrumentId, reason),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: instrumentKeys.all });
      queryClient.invalidateQueries({ queryKey: instrumentKeys.detail(variables.instrumentId) });
    },
  });
};

export const useAssignEngineer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["AssignEngineer"],
    mutationFn: ({ instrumentId, engineerId, role }) =>
      AssignEngineerService(instrumentId, engineerId, role),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: instrumentKeys.all });
      queryClient.invalidateQueries({ queryKey: instrumentKeys.detail(variables.instrumentId) });
    },
  });
};


export const useRemoveEngineerAssignment = () => {
  return useMutation({
    mutationKey: ["RemoveEngineerAssignment"],
    mutationFn: ({ instrumentId, engineerId }) =>
      RemoveEngineerAssignmentService(instrumentId, engineerId),
  });
};

//MAINTENANCE HISTORY HOOKS
export const useGetInstrumentMaintenanceHistory = (params = {}) => {
  return useQuery({
    queryKey: ["InstrumentMaintenanceHistory", params],
    queryFn: () => GetInstrumentMaintenanceHistoryService(params),
  });
};


export const useGetInstrumentMaintenanceGrouped = (params = {}) => {
  return useQuery({
    queryKey: ["InstrumentMaintenanceGrouped", params],
    queryFn: () => GetInstrumentMaintenanceGroupedService(params),
  });
};

/**
 * Get maintenance history for a specific instrument
 * @param {string} instrumentId
 */
export const useGetInstrumentMaintenanceById = (instrumentId) => {
  return useQuery({
    queryKey: ["InstrumentMaintenance", instrumentId],
    queryFn: () => GetInstrumentMaintenanceByIdService(instrumentId),
    enabled: !!instrumentId,
  });
};

/**
 * Get maintenance types for dropdown
 */
export const useGetInstrumentMaintenanceTypes = () => {
  return useQuery({
    queryKey: ["InstrumentMaintenanceTypes"],
    queryFn: () => GetInstrumentMaintenanceTypesService(),
    staleTime: 5 * 60 * 1000, // Cache 5 minutes
  });
};

/**
 * Get maintenance statuses for dropdown
 */
export const useGetInstrumentMaintenanceStatuses = () => {
  return useQuery({
    queryKey: ["InstrumentMaintenanceStatuses"],
    queryFn: () => GetInstrumentMaintenanceStatusesService(),
    staleTime: 5 * 60 * 1000,
  });
};

/**
 * Get equipment list by instrument ID
 * @param {string} instrumentId
 */
export const useGetEquipmentByInstrumentId = (instrumentId) => {
  return useQuery({
    queryKey: ["InstrumentEquipment", instrumentId],
    queryFn: () => GetEquipmentByInstrumentIdService(instrumentId),
    enabled: !!instrumentId,
  });
};
