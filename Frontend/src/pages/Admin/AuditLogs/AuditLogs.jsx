import React, { useState, useMemo } from "react";
import { Download, FileText, RefreshCw, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/common/PageHeader";
import { useGetAuditLogs } from "@/hooks/AdminHooks/useLogs";
import { useGetRoles } from "@/hooks/AdminHooks/useRole";
import {
  exportAuditLogsCsvService,
  exportAuditLogsPdfService,
} from "@/services/Admin/LogsService";
import {
  AuditLogFilters,
  AuditLogTable,
  AuditLogDetailModal,
} from "@/components/auditlogs";
import Pagination from "@/components/common/Pagination";
import DataLoadingFailed from "@/pages/Error/DataLoadingFailed";
import { useNotification } from "@/components/common/NotificationStack";
import { AUDIT_LOG_MESSAGES } from "@/messages/toastConstants";
import { 
  getAvailableAuditActions, 
  getAvailableEntityTypes 
} from "@/messages/httpConstants";
import * as S from "./styles/AuditLogs.styled";

const AuditLogs = () => {
  const [selectedLog, setSelectedLog] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  // Filters tạm thời (trước khi apply)
  const [tempFilters, setTempFilters] = useState({
    action: "",
    userEmail: "",
    entityType: "",
    roleName: "",
  });

  const notification = useNotification();

  const {
    logs,
    totalItems,
    totalPages,
    page,
    pageSize,
    filters,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
    handlePageChange,
    handlePageSizeChange,
    handleApplyFilters,
    handleClearFilters,
  } = useGetAuditLogs();

  const { data: rolesData } = useGetRoles();

  const availableActions = useMemo(() => getAvailableAuditActions(), []);
  const availableEntityTypes = useMemo(() => getAvailableEntityTypes(), []);
  const availableRoles = useMemo(() => {
    // rolesData từ hook là response.data, cần lấy response.data.data.items
    if (!rolesData?.data?.items) return [];
    return rolesData.data.items.map(role => role.name);
  }, [rolesData]);

  const handleTempFilterChange = (field, value) => {
    setTempFilters((prev) => ({ ...prev, [field]: value }));
  };

  const onApplyFilters = () => {
    handleApplyFilters(tempFilters);
    notification.showSuccess(
      AUDIT_LOG_MESSAGES.FILTER.APPLIED.title,
      AUDIT_LOG_MESSAGES.FILTER.APPLIED.message
    );
  };

  const onClearFilters = () => {
    const clearedFilters = {
      action: "",
      userEmail: "",
      entityType: "",
      roleName: "",
    };
    setTempFilters(clearedFilters);
    handleClearFilters();
    notification.showInfo(
      AUDIT_LOG_MESSAGES.FILTER.CLEARED.title,
      AUDIT_LOG_MESSAGES.FILTER.CLEARED.message
    );
  };

  const handleExport = async (format) => {
    if (!["pdf", "csv"].includes(format)) {
      notification.showInfo(
        "Export Feature",
        `Export to ${format.toUpperCase()} will be available soon`
      );
      return;
    }

    try {
      setIsExporting(true);

      const cleanedFilters = Object.entries(filters).reduce((acc, [key, value]) => {
        if (value !== "" && value !== null && value !== undefined) {
          acc[key] = value;
        }
        return acc;
      }, {});

      const params = Object.keys(cleanedFilters).length
        ? { filters: JSON.stringify(cleanedFilters) }
        : {};

      const serviceMap = {
        pdf: exportAuditLogsPdfService,
        csv: exportAuditLogsCsvService,
      };

      const mimeTypeMap = {
        pdf: "application/pdf",
        csv: "text/csv;charset=utf-8",
      };

      const response = await serviceMap[format](params);

      const blob = new Blob([response.data], { type: mimeTypeMap[format] });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      const contentDisposition = response.headers["content-disposition"] || "";
      const fileNameMatch = contentDisposition.match(/filename="?([^";]+)"?/i);
      const fileName = fileNameMatch?.[1] || `audit-logs-${Date.now()}.${format}`;

      link.href = downloadUrl;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);

      notification.showSuccess(
        "Export Success",
        `${format.toUpperCase()} exported successfully`
      );
    } catch (exportError) {
      notification.showError(
        "Export Failed",
        exportError?.response?.data?.message ||
          `Unable to export audit logs to ${format.toUpperCase()}`
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleViewDetail = (log) => {
    setSelectedLog(log);
    setIsModalOpen(true);
  };

  const handleRefresh = () => {
    refetch();
    notification.showSuccess(
      AUDIT_LOG_MESSAGES.FETCH.SUCCESS.title,
      AUDIT_LOG_MESSAGES.FETCH.SUCCESS.message
    );
  };

  // Hiển thị error page nếu có lỗi
  if (isError) {
    return (
      <DataLoadingFailed
        onRetry={refetch}
        message={error?.message || AUDIT_LOG_MESSAGES.LIST.LOAD_ERROR.message}
      />
    );
  }

  return (
    <S.Container>
      <PageHeader
        title="Audit"
        highlight="Logs"
        subtitle="Complete tracking of all system actions, user activities and security events"
        actions={
          <S.HeaderActions>
            <Button variant="outline-accent" onClick={handleRefresh}>
              <RefreshCw size={18} />
              Refresh
            </Button>
            <Button
              variant="outline-accent"
              onClick={() => handleExport("csv")}
              disabled={isExporting}
            >
              <FileText size={18} />
              {isExporting ? "Exporting..." : "Export CSV"}
            </Button>
            <Button
              variant="outline-accent"
              onClick={() => handleExport("pdf")}
              disabled={isExporting}
            >
              <Download size={18} />
              {isExporting ? "Exporting..." : "Export PDF"}
            </Button>
          </S.HeaderActions>
        }
      />

      <AuditLogFilters
        tempFilters={tempFilters}
        onFilterChange={handleTempFilterChange}
        onApply={onApplyFilters}
        onClear={onClearFilters}
        actions={availableActions}
        entityTypes={availableEntityTypes}
        roles={availableRoles}
        isRefreshing={isFetching}
      />

      <AuditLogTable
        data={logs}
        onViewDetail={handleViewDetail}
        loading={isLoading}
      />

      {!isLoading && logs.length > 0 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          itemLabel="audit logs"
        />
      )}

      <AuditLogDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        logDetail={selectedLog}
      />
    </S.Container>
  );
};

export default AuditLogs;
