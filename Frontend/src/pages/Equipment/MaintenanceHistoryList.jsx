import React, { useState, useCallback, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ConfirmModal } from "@/components/ui/Modal/ConfirmModal";
import {
  Calendar,
  RefreshCw,
  Wrench,
  X,
  Download,
  FileText,
  User,
  DollarSign,
  PlayCircle,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import Pagination from "@/components/common/Pagination";
import { useDebounce } from "@/hooks/useDebounce";
import { FilterSelect } from "@/components/common/FilterSelect";
import {
  useGetAllMaintenanceHistory,
  useGetEquipments,
  useUpdateMaintenanceStatus,
} from "@/hooks/EquipmentHooks/useEquipment";
import { useNotification } from "@/components/common/NotificationStack";
import { MAINTENANCE_MESSAGES } from "@/messages/toastConstants";
import {
  ExportEquipmentMaintenanceHistoryPdfService,
  ExportEquipmentMaintenanceHistoryCsvService,
} from "@/services/Equipment/EquipmentService";
// ADD IMPORT
import CardContainerReponsive from "@/components/common/CardContainerReponsive";
// Store for permission check
import { useUserStore } from "@/store/UserStore";

// UI Components
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Styled Components
import {
  PageContainer,
  FilterSection,
  FilterGroup,
  FilterLabel,
  FilterInput,
  StatusBadge,
  ActionGroup,
} from "./styles/Equipment.styled";

// Import PageHeader mới có hiệu ứng
import PageHeaderCommon from "@/components/common/PageHeader";

// State machine: allowed status transitions
const ALLOWED_TRANSITIONS = {
  Scheduled: ["In Progress", "Cancelled"],
  "In Progress": ["Completed", "Cancelled"],
};

// Status → color mapping for StatusBadge
const getStatusColor = (status) => {
  switch (status) {
    case "Completed":
      return "Active";       // green
    case "Scheduled":
      return "Maintenance";  // amber
    case "In Progress":
      return "Maintenance";  // amber
    case "Cancelled":
      return "Inactive";     // gray
    case "Pending":
      return "Maintenance";  // amber
    default:
      return "Inactive";
  }
};

// Status action button configs
const STATUS_ACTIONS = {
  "In Progress": { icon: PlayCircle, variant: "info", label: "Start" },
  Completed: { icon: CheckCircle2, variant: "success", label: "Complete" },
  Cancelled: { icon: XCircle, variant: "destructive", label: "Cancel" },
};

/**
 * MaintenanceHistoryList - Trang xem tất cả lịch sử bảo trì
 * SHARED MODULE - Accessible by Admin, Supervisor, Engineer
 */
const MaintenanceHistoryList = () => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  // Permission check
  const user = useUserStore((state) => state.user);
  const permissions = user?.permissions || [];
  const userRole = user?.role || "";
  const isAdmin = permissions.includes("ALL");
  const isSupervisor = userRole === "Field Supervisor" || userRole === "Supervisor";
  const isManagerRole = isAdmin || isSupervisor ||
    permissions.includes("UPDATE_EQUIPMENT") ||
    permissions.includes("CREATE_EQUIPMENT");
  const currentUserName = user?.fullName || "";

  // Status update mutation
  const statusMutation = useUpdateMaintenanceStatus();
  const [updatingId, setUpdatingId] = useState(null);

  // Confirmation dialog state
  const [pendingAction, setPendingAction] = useState(null); // { recordId, nextStatus }

  // Local state cho filters & pagination
  const [filters, setFilters] = useState({
    search: "",
    equipmentId: "",
    type: "",
    status: "",
    dateFrom: "",
    dateTo: "",
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isExportingCsv, setIsExportingCsv] = useState(false);
  const columns = [
    {
      key: "date",
      label: "Date",
      render: (_, record) => (
        <div className="flex items-center gap-2">
          <Calendar size={14} className="text-gray-500" />
          {formatDate(record.date)}
        </div>
      ),
    },
    {
      key: "equipment",
      label: "Equipment",
      render: (_, record) => (
        <div>
          <div className="font-medium text-white">
            {record.equipment?.name || "N/A"}
          </div>
          <div className="text-xs text-gray-500">
            {record.equipment?.equipmentId || record.equipmentId}
          </div>
        </div>
      ),
    },
    {
      key: "type",
      label: "Type",
      render: (_, record) => (
        <StatusBadge $status={getTypeBadgeColor(record.type)}>
          {record.type}
        </StatusBadge>
      ),
    },
    {
      key: "description",
      label: "Description",
      render: (_, record) => (
        <span className="line-clamp-2">{record.description}</span>
      ),
    },
    {
      key: "performedBy",
      label: "Performed By",
      render: (_, record) => (
        <div className="flex items-center gap-2">
          <User size={14} className="text-gray-500" />
          {record.performedBy}
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (_, record) => (
        <StatusBadge $status={getStatusColor(record.status)}>
          {record.status}
        </StatusBadge>
      ),
    },
    {
      key: "cost",
      label: "Cost",
      render: (_, record) => (
        <div className="flex items-center gap-1 text-green-400">
          <DollarSign size={14} />
          {formatCurrency(record.cost).replace("$", "")}
        </div>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (_, record) => {
        const isOwnRecord = record.performedBy === currentUserName;
        const canActOnThis = isManagerRole || isOwnRecord;
        const transitions = ALLOWED_TRANSITIONS[record.status];

        if (!canActOnThis || !transitions) {
          return <span className="text-xs text-gray-600">—</span>;
        }

        return (
          <ActionGroup>
            <TooltipProvider delayDuration={200}>
              {transitions.map((nextStatus) => {
                const action = STATUS_ACTIONS[nextStatus];
                if (!action) return null;

                const ActionIcon = action.icon;
                const isUpdating = updatingId === record.id;

                return (
                  <Tooltip key={nextStatus}>
                    <TooltipTrigger asChild>
                      <Button
                        variant={action.variant}
                        size="icon-sm"
                        disabled={isUpdating}
                        onClick={() =>
                          openConfirm(record.id, nextStatus)
                        }
                      >
                        {isUpdating ? (
                          <RefreshCw size={14} className="animate-spin" />
                        ) : (
                          <ActionIcon size={14} />
                        )}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>{action.label}</TooltipContent>
                  </Tooltip>
                );
              })}
            </TooltipProvider>
          </ActionGroup>
        );
      },
    },
  ];
  // Debounce search để tránh gọi API mỗi keystroke
  const debouncedSearch = useDebounce(filters.search, 400);

  // Maintenance type options for filter dropdown
  const maintenanceTypes = ["Preventive", "Corrective", "Calibration", "Inspection", "Replacement"];

  // Build query params - Backend expects: { page, pageSize, filters: JSON string, startDate, endDate, equipmentId }
  const buildQueryParams = () => {
    const params = {
      page,
      pageSize,
    };

    // Build filters object for fields that backend can filter on MaintenanceHistory model
    const filterObj = {};
    if (filters.type) filterObj.type = filters.type;
    if (filters.status) filterObj.status = filters.status;
    if (debouncedSearch) filterObj.description = debouncedSearch; // Search in description with debounce

    // Only add filters if not empty
    if (Object.keys(filterObj).length > 0) {
      params.filters = JSON.stringify(filterObj);
    }

    // equipmentId sent as separate param (not in filters JSON) for exact match
    if (filters.equipmentId) params.equipmentId = filters.equipmentId;

    // Date range params are handled separately by backend
    if (filters.dateFrom) params.startDate = filters.dateFrom;
    if (filters.dateTo) params.endDate = filters.dateTo;

    return params;
  };

  const queryParams = buildQueryParams();

  // TanStack Query hooks
  const {
    data: maintenanceData,
    isLoading,
    isFetching,
    isError,
    error,
  } = useGetAllMaintenanceHistory(queryParams);

  const { data: equipmentsData } = useGetEquipments({});

  // Lấy data từ response - Backend returns: { data: { page, pageSize, totalItem, totalPage, items } }
  const maintenanceHistory = maintenanceData?.data?.items || [];
  const pagination = {
    page: maintenanceData?.data?.page || 1,
    pageSize: maintenanceData?.data?.pageSize || 10,
    total: maintenanceData?.data?.totalItem || 0,
    totalPages: maintenanceData?.data?.totalPage || 0,
  };
  const equipments = equipmentsData?.data?.items || [];

  // Maintenance status options (hardcoded vì thường ít thay đổi)
  const maintenanceStatuses = ["Completed", "In Progress", "Scheduled", "Cancelled"];

  // Show error toast when fetch fails
  useEffect(() => {
    if (isError && error) {
      showError(
        MAINTENANCE_MESSAGES.LIST.LOAD_ERROR.title,
        error?.message || MAINTENANCE_MESSAGES.LIST.LOAD_ERROR.message
      );
    }
  }, [isError, error, showError]);

  // Handlers - Filter
  const handleSearch = useCallback((e) => {
    setFilters((prev) => ({ ...prev, search: e.target.value }));
    setPage(1);
  }, []);

  const handleTypeFilter = useCallback((value) => {
    setFilters((prev) => ({ ...prev, type: value }));
    setPage(1);
  }, []);

  const handleStatusFilter = useCallback((value) => {
    setFilters((prev) => ({ ...prev, status: value }));
    setPage(1);
  }, []);

  const handleEquipmentFilter = useCallback((value) => {
    setFilters((prev) => ({ ...prev, equipmentId: value }));
    setPage(1);
  }, []);

  const handleDateFromFilter = useCallback((e) => {
    setFilters((prev) => ({ ...prev, dateFrom: e.target.value }));
    setPage(1);
  }, []);

  const handleDateToFilter = useCallback((e) => {
    setFilters((prev) => ({ ...prev, dateTo: e.target.value }));
    setPage(1);
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters({
      search: "",
      equipmentId: "",
      type: "",
      status: "",
      dateFrom: "",
      dateTo: "",
    });
    setPage(1);
  }, []);

  const handleRefresh = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["maintenance-history"] });
  }, [queryClient]);

  // Handler cho pagination
  const handlePageChange = useCallback((newPage) => {
    setPage(newPage);
  }, []);

  const handlePageSizeChange = useCallback((newPageSize) => {
    setPageSize(newPageSize);
    setPage(1); // Reset về trang 1 khi đổi page size
  }, []);

  // Export handlers (placeholder)
  const handleExportCSV = useCallback(async () => {
    try {
      setIsExportingCsv(true);
      const exportParams = {
        ...queryParams,
        limit: 5000,
      };

      const response = await ExportEquipmentMaintenanceHistoryCsvService(exportParams);
      const blob = new Blob([response.data], { type: "text/csv;charset=utf-8" });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      const contentDisposition = response.headers["content-disposition"] || "";
      const fileNameMatch = contentDisposition.match(/filename="?([^";]+)"?/i);
      const fileName = fileNameMatch?.[1] || `equipment-maintenance-history-${Date.now()}.csv`;

      link.href = downloadUrl;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);

      showSuccess("Export Success", "Maintenance history CSV exported successfully.");
    } catch (err) {
      const message = err?.response?.data?.message || "Unable to export maintenance history to CSV.";
      showError("Export Failed", message);
    } finally {
      setIsExportingCsv(false);
    }
  }, [queryParams, showSuccess, showError]);

  const handleExportPDF = useCallback(async () => {
    try {
      setIsExportingPdf(true);
      const exportParams = {
        ...queryParams,
        limit: 5000,
      };

      const response = await ExportEquipmentMaintenanceHistoryPdfService(exportParams);
      const blob = new Blob([response.data], { type: "application/pdf" });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      const contentDisposition = response.headers["content-disposition"] || "";
      const fileNameMatch = contentDisposition.match(/filename="?([^";]+)"?/i);
      const fileName = fileNameMatch?.[1] || `equipment-maintenance-history-${Date.now()}.pdf`;

      link.href = downloadUrl;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);

      showSuccess("Export Success", "Maintenance history PDF exported successfully.");
    } catch (err) {
      const message = err?.response?.data?.message || "Unable to export maintenance history to PDF.";
      showError("Export Failed", message);
    } finally {
      setIsExportingPdf(false);
    }
  }, [queryParams, showSuccess, showError]);

  // Status update handler (called after confirmation)
  const handleStatusUpdate = useCallback(async (recordId, newStatus) => {
    setUpdatingId(recordId);
    setPendingAction(null);
    try {
      await statusMutation.mutateAsync({
        id: recordId,
        payload: { status: newStatus },
      });
      showSuccess(
        MAINTENANCE_MESSAGES.STATUS_UPDATE.SUCCESS.title,
        `Status updated to "${newStatus}" successfully.`
      );
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        MAINTENANCE_MESSAGES.STATUS_UPDATE.ERROR.message;
      showError(MAINTENANCE_MESSAGES.STATUS_UPDATE.ERROR.title, message);
    } finally {
      setUpdatingId(null);
    }
  }, [statusMutation, showSuccess, showError]);

  // Open confirmation dialog
  const openConfirm = useCallback((recordId, nextStatus) => {
    setPendingAction({ recordId, nextStatus });
  }, []);

  // Confirmation dialog config per status
  const getConfirmConfig = (nextStatus) => {
    switch (nextStatus) {
      case "In Progress":
        return {
          variant: "info",
          title: "Start Maintenance",
          alertTitle: "Confirm Start",
          message: "Are you sure you want to start working on this maintenance task? The status will change to \"In Progress\".",
          confirmText: "Start",
        };
      case "Completed":
        return {
          variant: "success",
          title: "Complete Maintenance",
          alertTitle: "Confirm Completion",
          message: "Are you sure this maintenance task is completed? This action cannot be undone.",
          confirmText: "Complete",
        };
      case "Cancelled":
        return {
          variant: "danger",
          title: "Cancel Maintenance",
          alertTitle: "Confirm Cancellation",
          message: "Are you sure you want to cancel this maintenance task? This action cannot be undone.",
          confirmText: "Cancel Task",
        };
      default:
        return {
          variant: "warning",
          title: "Update Status",
          alertTitle: "Confirm Update",
          message: `Are you sure you want to change the status to "${nextStatus}"?`,
          confirmText: "Confirm",
        };
    }
  };

  // Format helpers
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
  };

  const formatCurrency = (amount) => {
    if (!amount) return "-";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  // Get type badge color
  const getTypeBadgeColor = (type) => {
    switch (type) {
      case "Preventive":
        return "Active";
      case "Corrective":
        return "Maintenance";
      case "Calibration":
        return "Active";
      case "Inspection":
        return "Active";
      case "Replacement":
        return "Maintenance";
      default:
        return "Inactive";
    }
  };

  return (
    <PageContainer>
      {/* THAY THẾ PAGEHEADER TẠI ĐÂY - GIỮ NGUYÊN LOGIC EXPORT CỦA ÔNG */}
      <PageHeaderCommon
        title="Maintenance"
        highlight="History"
        subtitle="Manage and track all technical assets and their operational status"
        actions={
          <div style={{ display: "flex", gap: "8px" }}>
            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" onClick={handleExportCSV} disabled={isExportingCsv}>
                    <FileText size={18} />
                    {isExportingCsv ? "Exporting..." : "Export CSV"}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Export to CSV file</TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline-accent" onClick={handleExportPDF} disabled={isExportingPdf}>
                    <Download size={18} />
                    {isExportingPdf ? "Exporting..." : "Export PDF"}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Export to PDF file</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        }
      />

      <CardContainerReponsive
        columns={columns}
        data={maintenanceHistory}
        keyField="id"
        loading={isLoading}
        emptyText={MAINTENANCE_MESSAGES.LIST.EMPTY.message}
        header={
          <>
            {/* giữ nguyên 2 filter section */}
            <FilterSection>
              <FilterGroup style={{ flex: 2 }}>
                <FilterLabel>Search</FilterLabel>
                <FilterInput
                  type="text"
                  placeholder="Search by description, performed by..."
                  value={filters.search}
                  onChange={handleSearch}
                />
              </FilterGroup>

              <FilterGroup>
                <FilterLabel>Equipment</FilterLabel>
                <FilterSelect
                  value={filters.equipmentId}
                  onValueChange={handleEquipmentFilter}
                  placeholder="All Equipment"
                  options={equipments.map((eq) => ({
                    value: eq.equipmentId,
                    label: eq.name,
                  }))}
                />
              </FilterGroup>

              <FilterGroup>
                <FilterLabel>Type</FilterLabel>
                <FilterSelect
                  value={filters.type}
                  onValueChange={handleTypeFilter}
                  placeholder="All Types"
                  options={maintenanceTypes.map((type) => ({
                    value: type,
                    label: type,
                  }))}
                />
              </FilterGroup>

              <FilterGroup>
                <FilterLabel>Status</FilterLabel>
                <FilterSelect
                  value={filters.status}
                  onValueChange={handleStatusFilter}
                  placeholder="All Statuses"
                  options={maintenanceStatuses.map((status) => ({
                    value: status,
                    label: status,
                  }))}
                />
              </FilterGroup>
            </FilterSection>

            <FilterSection style={{ marginTop: "-12px" }}>
              <FilterGroup>
                <FilterLabel>Date From</FilterLabel>
                <FilterInput
                  type="date"
                  value={filters.dateFrom}
                  onChange={handleDateFromFilter}
                />
              </FilterGroup>

              <FilterGroup>
                <FilterLabel>Date To</FilterLabel>
                <FilterInput
                  type="date"
                  value={filters.dateTo}
                  onChange={handleDateToFilter}
                />
              </FilterGroup>

              <FilterGroup style={{ flex: "none" }}>
                <FilterLabel>&nbsp;</FilterLabel>
                <div style={{ display: "flex", gap: "8px" }}>
                  <Button variant="outline" onClick={handleResetFilters}>
                    <X size={16} />
                    Clear
                  </Button>
                  <Button
                    variant="info"
                    onClick={handleRefresh}
                    disabled={isFetching}
                  >
                    <RefreshCw
                      size={16}
                      className={isFetching ? "animate-spin" : ""}
                    />
                    {isFetching ? "Loading..." : "Refresh"}
                  </Button>
                </div>
              </FilterGroup>
            </FilterSection>
          </>
        }
      />

      {!isLoading && maintenanceHistory.length > 0 && (
        <Pagination
          currentPage={page}
          totalPages={pagination.totalPages}
          totalItems={pagination.total}
          pageSize={pageSize}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          itemLabel="records"
        />
      )}

      {/* Confirmation Dialog for Status Updates */}
      {pendingAction && (() => {
        const config = getConfirmConfig(pendingAction.nextStatus);
        return (
          <ConfirmModal
            isOpen={!!pendingAction}
            onClose={() => setPendingAction(null)}
            onConfirm={() => handleStatusUpdate(pendingAction.recordId, pendingAction.nextStatus)}
            title={config.title}
            alertTitle={config.alertTitle}
            message={config.message}
            variant={config.variant}
            confirmText={config.confirmText}
            cancelText="Go Back"
            isLoading={!!updatingId}
          />
        );
      })()}
    </PageContainer>
  );
};

export default MaintenanceHistoryList;