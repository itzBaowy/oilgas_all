import { useState, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  GetIncidentsService,
  GetMyTasksService,
  GetIncidentByIdService,
  RespondToIncidentService,
  AcknowledgeIncidentService,
  SubmitRepairService,
  CheckInstrumentLockdownService,
  GetActiveAlertsService,
  ReportManualIncidentService,
  GetAvailableEngineersService,
  AssignEngineerToIncidentService,
} from "@/services/Supervisor/IncidentService";
import {
  INCIDENT_STATUS,
  canAcknowledge as checkCanAcknowledge,
  canRespond as checkCanRespond,
} from "@/messages/incidentConstants";
import { INCIDENT_MESSAGES } from "@/messages/toastConstants";
import { useNotification } from "@/components/common/NotificationStack";
import { useUserStore } from "@/store/UserStore";

export const incidentKeys = {
  all: ["incidents"],
  list: (params) => ["incidents", "list", params],
  myTasks: (params) => ["incidents", "my-tasks", params],
  detail: (id) => ["incidents", "detail", id],
  lockdown: (instrumentId) => ["incidents", "lockdown", instrumentId],
  activeAlerts: ["incidents", "active-alerts"],
  availableEngineers: (incidentId) => ["incidents", "available-engineers", incidentId],
};

export const useGetIncidents = (params = {}, options = {}) => {
  return useQuery({
    queryKey: incidentKeys.list(params),
    queryFn: async () => {
      const response = await GetIncidentsService(params);
      return response.data.data;
    },
    staleTime: 30000,
    ...options,
  });
};

export const useGetMyTasks = (params = {}, options = {}) => {
  return useQuery({
    queryKey: incidentKeys.myTasks(params),
    queryFn: async () => {
      const response = await GetMyTasksService(params);
      return response.data.data;
    },
    staleTime: 15000,
    ...options,
  });
};

export const useGetIncidentById = (incidentId, options = {}) => {
  return useQuery({
    queryKey: incidentKeys.detail(incidentId),
    queryFn: async () => {
      const response = await GetIncidentByIdService(incidentId);
      return response.data.data;
    },
    enabled: !!incidentId,
    ...options,
  });
};

export const useRespondToIncident = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: async (payload) => {
      const { incidentId, ...data } = payload;
      return RespondToIncidentService(incidentId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: incidentKeys.all });
      queryClient.invalidateQueries({ queryKey: ["Instruments"] });
      showSuccess(
        INCIDENT_MESSAGES.RESPOND.SUCCESS.title,
        INCIDENT_MESSAGES.RESPOND.SUCCESS.message
      );
    },
    onError: (error) => {
      const message = error?.response?.data?.message || INCIDENT_MESSAGES.RESPOND.ERROR.message;
      showError(INCIDENT_MESSAGES.RESPOND.ERROR.title, message);
    },
  });
};

export const useAcknowledgeIncident = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: AcknowledgeIncidentService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: incidentKeys.all });
      queryClient.invalidateQueries({ queryKey: ["incidents", "my-tasks"] });
      queryClient.invalidateQueries({ queryKey: ["Instruments"] });
      showSuccess(
        INCIDENT_MESSAGES.ACKNOWLEDGE.SUCCESS.title,
        INCIDENT_MESSAGES.ACKNOWLEDGE.SUCCESS.message
      );
    },
    onError: (error) => {
      const message = error?.response?.data?.message || INCIDENT_MESSAGES.ACKNOWLEDGE.ERROR.message;
      showError(INCIDENT_MESSAGES.ACKNOWLEDGE.ERROR.title, message);
    },
  });
};

export const useSubmitRepair = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: async ({ incidentId, ...data }) => {
      return SubmitRepairService(incidentId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: incidentKeys.all });
      queryClient.invalidateQueries({ queryKey: ["incidents", "my-tasks"] });
      queryClient.invalidateQueries({ queryKey: ["Instruments"] });
      showSuccess(
        INCIDENT_MESSAGES.REPAIR_SUBMIT?.SUCCESS?.title || "Repair Submitted",
        INCIDENT_MESSAGES.REPAIR_SUBMIT?.SUCCESS?.message || "Repair has been submitted for verification."
      );
    },
    onError: (error) => {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        INCIDENT_MESSAGES.REPAIR_SUBMIT?.ERROR?.message ||
        "Unable to submit repair. Please try again.";
      showError(
        INCIDENT_MESSAGES.REPAIR_SUBMIT?.ERROR?.title || "Submit Failed",
        message
      );
    },
  });
};

export const useCheckInstrumentLockdown = (instrumentId, options = {}) => {
  return useQuery({
    queryKey: incidentKeys.lockdown(instrumentId),
    queryFn: async () => {
      const response = await CheckInstrumentLockdownService(instrumentId);
      return response.data.data;
    },
    enabled: !!instrumentId,
    staleTime: 10000,
    ...options,
  });
};

/**
 * CROSS-MODULE LOCKDOWN CHECK
 * Alias for useCheckInstrumentLockdown with better naming
 * Use this in Equipment/Instrument pages to check lockdown status
 */
export const useCheckLockdown = useCheckInstrumentLockdown;

/**
 * GET AVAILABLE ENGINEERS FOR INCIDENT ASSIGNMENT
 * Returns prioritized list: rig-assigned + free > free > rig-assigned + busy > busy
 */
export const useGetAvailableEngineers = (incidentId, options = {}) => {
  return useQuery({
    queryKey: incidentKeys.availableEngineers(incidentId),
    queryFn: async () => {
      const response = await GetAvailableEngineersService(incidentId);
      return response.data.data;
    },
    enabled: !!incidentId,
    staleTime: 15000,
    ...options,
  });
};

/**
 * ASSIGN ENGINEER TO INCIDENT (Supervisor only)
 * Assigns selected engineer and changes status to ACKNOWLEDGED
 */
export const useAssignEngineerToIncident = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: async ({ incidentId, engineerId }) => {
      return AssignEngineerToIncidentService(incidentId, engineerId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: incidentKeys.all });
      queryClient.invalidateQueries({ queryKey: incidentKeys.activeAlerts });
      queryClient.invalidateQueries({ queryKey: ["Instruments"] });
      showSuccess(
        INCIDENT_MESSAGES.ASSIGN_ENGINEER.SUCCESS.title,
        INCIDENT_MESSAGES.ASSIGN_ENGINEER.SUCCESS.message
      );
    },
    onError: (error) => {
      const message =
        error?.response?.data?.message ||
        INCIDENT_MESSAGES.ASSIGN_ENGINEER.ERROR.message;
      showError(INCIDENT_MESSAGES.ASSIGN_ENGINEER.ERROR.title, message);
    },
  });
};

/**
 * BRANCH 1: REAL-TIME ALERTS
 * Hook to get active alerts for the alert banner
 * Returns: { items, count, hasHighSeverity }
 */
export const useGetActiveAlerts = (options = {}) => {
  return useQuery({
    queryKey: incidentKeys.activeAlerts,
    queryFn: async () => {
      const response = await GetActiveAlertsService();
      return response.data.data;
    },
    staleTime: 15000, // Refresh every 15 seconds
    refetchInterval: 30000, // Auto-refetch every 30 seconds for real-time
    ...options,
  });
};

/**
 * BRANCH 1: ACKNOWLEDGE ALERT (Engineer ONLY)
 * Changes status from OPEN -> ACKNOWLEDGED
 * Meaning: "I have seen this alert"
 */
export const useAcknowledgeAlert = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();
  const user = useUserStore.getState().user;
  const userPermissions = user?.permissions || [];

  return useMutation({
    mutationFn: async (incidentId) => {
      // Permission validation (ACKNOWLEDGE_ALERT required)
      if (!checkCanAcknowledge(userPermissions, INCIDENT_STATUS.OPEN)) {
        throw new Error("You do not have permission to acknowledge alerts");
      }
      return AcknowledgeIncidentService(incidentId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: incidentKeys.all });
      queryClient.invalidateQueries({ queryKey: incidentKeys.activeAlerts });
      queryClient.invalidateQueries({ queryKey: ["Instruments"] });
      showSuccess(
        INCIDENT_MESSAGES.ACKNOWLEDGE.SUCCESS.title,
        INCIDENT_MESSAGES.ACKNOWLEDGE.SUCCESS.message
      );
    },
    onError: (error) => {
      const message = error?.response?.data?.message || error?.message || INCIDENT_MESSAGES.ACKNOWLEDGE.ERROR.message;
      showError(INCIDENT_MESSAGES.ACKNOWLEDGE.ERROR.title, message);
    },
  });
};

/**
 * BRANCH 2: RESPOND TO INCIDENT (Supervisor ONLY)
 * Changes status to IN_PROGRESS or RESOLVED
 * Requires: status field
 */
export const useRespondToIncidentV2 = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();
  const user = useUserStore.getState().user;
  const userPermissions = user?.permissions || [];

  return useMutation({
    mutationFn: async (payload) => {
      // Permission validation (RESPOND_INCIDENT or HANDLE_INCIDENT required)
      if (!checkCanRespond(userPermissions, payload.currentStatus)) {
        throw new Error("You do not have permission to respond to incidents");
      }
      // Destructure: tách incidentId ra khỏi data trước khi gọi service
      const { incidentId, currentStatus: _currentStatus, ...data } = payload;
      return RespondToIncidentService(incidentId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: incidentKeys.all });
      queryClient.invalidateQueries({ queryKey: incidentKeys.activeAlerts });
      queryClient.invalidateQueries({ queryKey: ["Instruments"] });
      showSuccess(
        INCIDENT_MESSAGES.RESPOND.SUCCESS.title,
        INCIDENT_MESSAGES.RESPOND.SUCCESS.message
      );
    },
    onError: (error) => {
      const message = error?.response?.data?.message || error?.message || INCIDENT_MESSAGES.RESPOND.ERROR.message;
      showError(INCIDENT_MESSAGES.RESPOND.ERROR.title, message);
    },
  });
};

/**
 * @deprecated REMOVED — useIncidentAutoTrigger đã được thay thế bởi:
 *   - Backend: systemConfig.service.js → _scanViolationsAfterThresholdChange() 
 *     (background scan khi Admin thay đổi threshold)
 *   - Frontend: hooks/Socket.IO/useThresholdSocket.js
 *     (lắng nghe socket event "threshold_updated" → Toast + Deep Link)
 *
 * Logic kiểm tra ngưỡng giờ chạy ở phía Backend (single source of truth),
 * không còn ở Frontend với mock data nữa.
 */

/**
 * MANUAL FAULT REPORT (Supervisor + Engineer)
 * Creates a new incident for an instrument based on manual observation
 */
export const useReportManualIncident = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: (data) => ReportManualIncidentService(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: incidentKeys.all });
      queryClient.invalidateQueries({ queryKey: incidentKeys.activeAlerts });
      queryClient.invalidateQueries({ queryKey: ["Instruments"] });
      showSuccess(
        INCIDENT_MESSAGES.MANUAL_REPORT.SUCCESS.title,
        INCIDENT_MESSAGES.MANUAL_REPORT.SUCCESS.message
      );
    },
    onError: (error) => {
      const message = error?.response?.data?.message || INCIDENT_MESSAGES.MANUAL_REPORT.ERROR.message;
      showError(INCIDENT_MESSAGES.MANUAL_REPORT.ERROR.title, message);
    },
  });
};

export const useIncidentFilters = (initialFilters = {}) => {
  const [filters, setFilters] = useState({
    incidentId: "",
    instrumentId: "",
    status: "",
    severity: "",
    type: "",
    startDate: "",
    endDate: "",
    page: 1,
    pageSize: 10,
    ...initialFilters,
  });

  const updateFilter = useCallback((key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key !== "page" && key !== "pageSize" ? 1 : prev.page,
    }));
  }, []);

  const updateMultipleFilters = useCallback((newFilters) => {
    setFilters((prev) => ({
      ...prev,
      ...newFilters,
      page: 1,
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters({
      incidentId: "",
      instrumentId: "",
      status: "",
      severity: "",
      type: "",
      startDate: "",
      endDate: "",
      page: 1,
      pageSize: 10,
    });
  }, []);

  const setPage = useCallback((page) => {
    setFilters((prev) => ({ ...prev, page }));
  }, []);

  const setPageSize = useCallback((pageSize) => {
    setFilters((prev) => ({ ...prev, pageSize, page: 1 }));
  }, []);

  const cleanedFilters = Object.entries(filters).reduce((acc, [key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      acc[key] = value;
    }
    return acc;
  }, {});

  return {
    filters,
    cleanedFilters,
    updateFilter,
    updateMultipleFilters,
    resetFilters,
    setPage,
    setPageSize,
  };
};
