import { useState, useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getApiLogsService, getAuditLogsService } from "../../services/Admin/LogsService";
import { PAGINATION_DEFAULTS, FILTER_DEFAULTS, AUDIT_FILTER_DEFAULTS } from "./../../messages/httpConstants";

// Query keys cho React Query cache
export const logsKeys = {
  all: ["logs"],
  list: (params) => ["logs", "list", params],
};

// Query keys cho Audit Logs
export const auditLogsKeys = {
  all: ["audit-logs"],
  list: (params) => ["audit-logs", "list", params],
};

// Hàm xây dựng query parameters và filters clean
const buildQueryParams = (page, pageSize, filters) => {
  const queryParams = { page, pageSize };

  // Loại bỏ giá trị rỗng trong filters
  const cleanedFilters = Object.entries(filters).reduce((acc, [key, value]) => {
    if (value !== "" && value !== null && value !== undefined) {
      acc[key] = key === "statusCode" ? parseInt(value) : value;
    }
    return acc;
  }, {});

  // Thêm filters dưới dạng JSON string
  if (Object.keys(cleanedFilters).length > 0) {
    queryParams.filters = JSON.stringify(cleanedFilters);
  }

  return queryParams;
};

/**
 * Generic hook quản lý pagination và filtering (dùng chung cho cả API logs và Audit logs)
 */
const useLogsBase = (queryKey, fetchService, defaultFilters, options = {}) => {
  // State quản lý pagination và filters
  const [page, setPage] = useState(PAGINATION_DEFAULTS.PAGE);
  const [pageSize, setPageSize] = useState(PAGINATION_DEFAULTS.PAGE_SIZE);
  const [filters, setFilters] = useState(defaultFilters);

  // Tạo query params
  const queryParams = useMemo(
    () => buildQueryParams(page, pageSize, filters),
    [page, pageSize, filters]
  );

  // Fetch data từ API
  const query = useQuery({
    queryKey: queryKey(queryParams),
    queryFn: async () => {
      const response = await fetchService(queryParams);
      return response.data.data;
    },
    staleTime: 0,
    ...options,
  });

  // Tính toán giá trị từ query data
  const logs = useMemo(() => query.data?.items || [], [query.data?.items]);
  const totalItems = query.data?.totalItem || 0;
  const totalPages = query.data?.totalPage || 1;

  // Handler chuyển trang
  const handlePageChange = useCallback((newPage) => {
    setPage(newPage);
  }, []);

  // Handler thay đổi số items/trang
  const handlePageSizeChange = useCallback((newPageSize) => {
    setPageSize(parseInt(newPageSize));
    setPage(PAGINATION_DEFAULTS.PAGE);
  }, []);

  // Handler trang tiếp theo
  const handleNextPage = useCallback(() => {
    setPage((prev) => Math.min(prev + 1, totalPages));
  }, [totalPages]);

  // Handler trang trước
  const handlePrevPage = useCallback(() => {
    setPage((prev) => Math.max(prev - 1, 1));
  }, []);

  // Handler áp dụng filters
  const handleApplyFilters = useCallback((newFilters) => {
    setFilters(newFilters);
    setPage(PAGINATION_DEFAULTS.PAGE);
  }, []);

  // Handler xóa filters
  const handleClearFilters = useCallback(() => {
    setFilters(defaultFilters);
    setPage(PAGINATION_DEFAULTS.PAGE);
  }, [defaultFilters]);

  return {
    logs,
    totalItems,
    totalPages,
    page,
    pageSize,
    filters,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    handlePageChange,
    handlePageSizeChange,
    handleNextPage,
    handlePrevPage,
    handleApplyFilters,
    handleClearFilters,
  };
};

/**
 * Custom hook quản lý API logs với pagination và filtering
 */
export const useGetLogs = (options = {}) => {
  return useLogsBase(logsKeys.list, getApiLogsService, FILTER_DEFAULTS, options);
};

/**
 * Custom hook quản lý audit logs với pagination và filtering
 */
export const useGetAuditLogs = (options = {}) => {
  return useLogsBase(auditLogsKeys.list, getAuditLogsService, AUDIT_FILTER_DEFAULTS, options);
};