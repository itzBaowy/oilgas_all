import { useQuery } from "@tanstack/react-query";
import {
  getAdminDashboardService,
  getSupervisorDashboardService,
  getEngineerDashboardService,
} from "../../services/Dashboard/DashBoardService";
import { getAuditLogsService } from "../../services/Admin/LogsService";

// Query keys for React Query cache
export const dashboardKeys = {
  admin: ["dashboard", "admin"],
  supervisor: ["dashboard", "supervisor"],
  engineer: ["dashboard", "engineer"],
};

/**
 * Custom hook for Admin Dashboard
 */
export const useAdminDashboard = (options = {}) => {
  const query = useQuery({
    queryKey: dashboardKeys.admin,
    queryFn: async () => {
      const response = await getAdminDashboardService();
      return response.data?.data || response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 30 * 1000, // 30 seconds auto-refetch
    ...options,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

/**
 * Custom hook for Supervisor Dashboard
 */
export const useSupervisorDashboard = (options = {}) => {
  const query = useQuery({
    queryKey: dashboardKeys.supervisor,
    queryFn: async () => {
      const response = await getSupervisorDashboardService();
      return response.data?.data || response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 30 * 1000, // 30 seconds auto-refetch
    ...options,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

/**
 * Custom hook for Engineer Dashboard
 */
export const useEngineerDashboard = (options = {}) => {
  const query = useQuery({
    queryKey: dashboardKeys.engineer,
    queryFn: async () => {
      const response = await getEngineerDashboardService();
      return response.data?.data || response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 30 * 1000, // 30 seconds auto-refetch
    ...options,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

/**
 * Custom hook for fetching latest audit logs
 */
export const useLatestAuditLogs = (limit = 5, options = {}) => {
  const query = useQuery({
    queryKey: ["audit-logs", "latest", limit],
    queryFn: async () => {
      const response = await getAuditLogsService({ page: 1, pageSize: limit });
      return response.data?.data?.items || [];
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 30 * 1000, // 30 seconds auto-refetch
    ...options,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
};

