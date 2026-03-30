import React, { useState, useMemo } from "react";
import { Download, FileText, RefreshCw, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import CardContainerReponsive from "@/components/common/CardContainerReponsive";
import { useGetLogs } from "@/hooks/AdminHooks/useLogs";

// Import PageHeader có hiệu ứng thôi miên
import PageHeaderCommon from "@/components/common/PageHeader"; 

import {
  exportApiLogsCsvService,
  exportApiLogsPdfService,
} from "@/services/Admin/LogsService";
import { ApiLogFilters, ApiLogDetailModal } from "@/components/apilogs";
import Pagination from "@/components/common/Pagination";
import DataLoadingFailed from "@/pages/Error/DataLoadingFailed";
import { useNotification } from "@/components/common/NotificationStack";
import { API_LOG_MESSAGES } from "@/messages/toastConstants";
import { getAvailableMethods, getCommonStatusCodes } from "@/messages/httpConstants";
import { formatDateTime } from "@/utils/FormatDate";
import { TooltipCommon } from "@/components/common/Tooltip";

// Styled badges từ ApiLogTable
import * as T from "@/components/apilogs/styles/ApiLogTable.styled";
import * as S from "./styles/ApiLogs.styled";

// ── Helpers ────────────────────────────────────────────────────────
const truncateText = (text, maxLength = 20) => {
  if (!text || text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
};

const truncatePath = (path, maxLength = 50) => {
  if (!path || path.length <= maxLength) return path;
  return `${path.substring(0, maxLength)}...`;
};

// ── Columns ───────────────────────────────────────────────────────
const buildColumns = (onViewDetail) => [
  {
    key: "createdAt",
    label: "Timestamp",
    render: (val) => {
      const formatted = formatDateTime(val);
      return (
        <TooltipCommon text={formatted} side="top">
          <T.Timestamp>{truncateText(formatted, 16)}</T.Timestamp>
        </TooltipCommon>
      );
    },
  },
  {
    key: "userEmail",
    label: "User",
    render: (val, row) => {
      const userEmail = val || "Anonymous";
      return (
        <T.UserInfo>
          <TooltipCommon text={userEmail} side="top">
            <T.UserEmail>{truncateText(userEmail, 20)}</T.UserEmail>
          </TooltipCommon>
          {row.userId && <T.UserId>{row.userId.slice(0, 12)}...</T.UserId>}
        </T.UserInfo>
      );
    },
  },
  {
    key: "method",
    label: "Action",
    render: (val, row) => (
      <T.Action>
        <T.Method $method={val}>{val}</T.Method>
        <TooltipCommon text={row.path} side="top">
          <T.Path>{truncatePath(row.path)}</T.Path>
        </TooltipCommon>
      </T.Action>
    ),
  },
  {
    key: "statusCode",
    label: "Status",
    render: (val) => <T.StatusBadge $status={val}>{val}</T.StatusBadge>,
  },
  {
    key: "ipAddress",
    label: "IP Address",
    render: (val) => (
      <TooltipCommon text={val} side="top">
        <T.IPAddress>{truncateText(val, 15)}</T.IPAddress>
      </TooltipCommon>
    ),
  },
  {
    key: "responseTime",
    label: "Response Time",
    render: (val) => <T.ResponseTime $time={val}>{val}ms</T.ResponseTime>,
  },
  {
    key: "id",
    label: "Details",
    render: (_, row) => (
      <T.ActionButton onClick={() => onViewDetail(row)}>
        <Eye />
      </T.ActionButton>
    ),
  },
];

// ── Page ───────────────────────────────────────────────────────────
const ApiLogs = () => {
  const [selectedLog, setSelectedLog] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [tempFilters, setTempFilters] = useState({
    method: "",
    statusCode: "",
    userEmail: "",
    ipAddress: "",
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
  } = useGetLogs();

  const availableMethods     = useMemo(() => getAvailableMethods(), []);
  const availableStatusCodes = useMemo(() => getCommonStatusCodes(), []);

  const handleTempFilterChange = (field, value) =>
    setTempFilters((prev) => ({ ...prev, [field]: value }));

  const onApplyFilters = () => {
    handleApplyFilters(tempFilters);
    notification.showSuccess(
      API_LOG_MESSAGES.FILTER.APPLIED.title,
      API_LOG_MESSAGES.FILTER.APPLIED.message
    );
  };

  const onClearFilters = () => {
    const cleared = { method: "", statusCode: "", userEmail: "", ipAddress: "" };
    setTempFilters(cleared);
    handleClearFilters();
    notification.showInfo(
      API_LOG_MESSAGES.FILTER.CLEARED.title,
      API_LOG_MESSAGES.FILTER.CLEARED.message
    );
  };

  const handleExport = async (format) => {
    if (!["pdf", "csv"].includes(format)) {
      notification.showInfo("Export Feature", `Export to ${format.toUpperCase()} will be available soon`);
      return;
    }
    try {
      setIsExporting(true);
      const cleanedFilters = Object.entries(filters).reduce((acc, [k, v]) => {
        if (v !== "" && v !== null && v !== undefined)
          acc[k] = k === "statusCode" ? parseInt(v, 10) : v;
        return acc;
      }, {});
      const params = Object.keys(cleanedFilters).length
        ? { filters: JSON.stringify(cleanedFilters) }
        : {};
      const serviceMap  = { pdf: exportApiLogsPdfService, csv: exportApiLogsCsvService };
      const mimeTypeMap = { pdf: "application/pdf", csv: "text/csv;charset=utf-8" };
      const response = await serviceMap[format](params);
      const blob = new Blob([response.data], { type: mimeTypeMap[format] });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      const contentDisposition = response.headers["content-disposition"] || "";
      const fileNameMatch = contentDisposition.match(/filename="?([^";]+)"?/i);
      const fileName = fileNameMatch?.[1] || `api-logs-${Date.now()}.${format}`;
      link.href = downloadUrl;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
      notification.showSuccess("Export Success", `${format.toUpperCase()} exported successfully`);
    } catch (exportError) {
      notification.showError(
        "Export Failed",
        exportError?.response?.data?.message || `Unable to export API logs to ${format.toUpperCase()}`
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
      API_LOG_MESSAGES.FETCH.SUCCESS.title,
      API_LOG_MESSAGES.FETCH.SUCCESS.message
    );
  };

  const columns = useMemo(() => buildColumns(handleViewDetail), []);

  if (isError) {
    return (
      <DataLoadingFailed
        onRetry={refetch}
        message={error?.message || API_LOG_MESSAGES.LIST.LOAD_ERROR.message}
      />
    );
  }

  // ── Toolbar ────────────────────────────────────────────────────
  const toolbar = (
    <ApiLogFilters
      tempFilters={tempFilters}
      onFilterChange={handleTempFilterChange}
      onApply={onApplyFilters}
      onClear={onClearFilters}
      methods={availableMethods}
      statusCodes={availableStatusCodes}
      isRefreshing={isFetching}
    />
  );

  return (
    <S.Container>
      <PageHeaderCommon
        title="API"
        highlight="Logs"
        subtitle="Real-time monitoring of all system-wide actions and security events"
        actions={
          <>
            <Button variant="outline-accent" onClick={handleRefresh}>
              <RefreshCw size={18} /> Refresh
            </Button>
            <Button variant="outline-accent" onClick={() => handleExport("csv")} disabled={isExporting}>
              <FileText size={18} />
              {isExporting ? "Exporting..." : "Export CSV"}
            </Button>
            <Button variant="outline-accent" onClick={() => handleExport("pdf")} disabled={isExporting}>
              <Download size={18} />
              {isExporting ? "Exporting..." : "Export PDF"}
            </Button>
          </>
        }
      />

      <CardContainerReponsive
        columns={columns}
        data={logs}
        header={toolbar}
        keyField="id"
        loading={isLoading}
        emptyText="No API logs found matching your criteria."
      />

      {!isLoading && logs.length > 0 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          itemLabel="logs"
        />
      )}

      <ApiLogDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        logDetail={selectedLog}
      />
    </S.Container>
  );
};

export default ApiLogs;