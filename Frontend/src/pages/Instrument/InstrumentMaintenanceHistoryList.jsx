import React, { useState, useCallback, useEffect, useMemo } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { useQueryClient } from "@tanstack/react-query";
import * as Accordion from "@radix-ui/react-accordion";
import {
  RefreshCw,
  Anchor,
  X,
  Download,
  FileText,
  User,
  DollarSign,
  CalendarDays,
  ChevronDown,
  Layers,
  ChevronsUpDown,
  ChevronsDownUp,
  MapPin,
} from "lucide-react";
import { FilterSelect as RadixFilterSelect } from "@/components/common/FilterSelect";
import {
  useGetInstrumentMaintenanceGrouped,
  useGetInstrumentMaintenanceTypes,
  useGetInstrumentMaintenanceStatuses,
} from "@/hooks/InstrumentHooks/useInstrument";
import { useNotification } from "@/components/common/NotificationStack";
import { INSTRUMENT_MAINTENANCE_MESSAGES } from "@/messages/toastConstants";
import {
  ExportInstrumentMaintenanceHistoryPdfService,
  ExportInstrumentMaintenanceHistoryCsvService,
} from "@/services/Instrument/InstrumentService";
import CardContainerReponsive from "@/components/common/CardContainerReponsive";

// UI Components
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { StatCard, StatsGrid } from "@/components/dashboard";

// Import PageHeader mới
import PageHeaderCommon from "@/components/common/PageHeader";

// Styled Components
import {
  PageContainer,
  FilterGroup,
  FilterLabel,
  FilterInput,
  EmptyState,
  LoadingContainer,
  LoadingSpinner,
  StatusBadge,
  AccordionRoot,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
  AccordionContentInner,
  AccordionControls,
  ChevronIcon,
  InstrumentInfo,
  InstrumentIcon,
  InstrumentDetails,
  InstrumentName,
  InstrumentType,
  StatusPills,
  StatusPill,
  StatusPillsWrapper,
  FiltersCardWrapper,
  FilterRow,
  FiltersCardActions,
} from "../Equipment/styles/Equipment.styled";

// ── Helpers ────────────────────────────────────────────────────────
const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return "-";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
};

const getTypeBadgeColor = (type) => {
  switch (type) {
    case "Preventive":
    case "Calibration":
    case "Inspection":
      return "Active";
    case "Corrective":
    case "Replacement":
      return "Maintenance";
    default:
      return "Inactive";
  }
};

const getStatusBadgeColor = (status) => {
  switch (status) {
    case "Completed": return "Active";
    case "In Progress": return "Maintenance";
    case "Scheduled": return "Inactive";
    case "Cancelled": return "Decommissioned";
    default: return "Inactive";
  }
};

// ── MiniTable columns cho CardContainerReponsive ───────────────────
const MINI_TABLE_COLUMNS = [
  {
    key: "date",
    label: "Date",
    render: (val) => (
      <span style={{ whiteSpace: "nowrap" }}>{formatDate(val)}</span>
    ),
  },
  {
    key: "equipment",
    label: "Equipment",
    render: (val) =>
      val ? (
        <div>
          <div style={{ fontWeight: 500, color: "hsl(var(--foreground))" }}>
            {val.name}
          </div>
          <div style={{ fontSize: "11px", color: "hsl(var(--foreground))" }}>
            {val.type || val.id}
          </div>
        </div>
      ) : (
        <span style={{ color: "#6b7280" }}>—</span>
      ),
  },
  {
    key: "type",
    label: "Type",
    render: (val) => (
      <StatusBadge $status={getTypeBadgeColor(val)}>{val}</StatusBadge>
    ),
  },
  {
    key: "description",
    label: "Description",
    render: (val) => (
      <span className="line-clamp-2" style={{ maxWidth: "240px", display: "block" }}>
        {val}
      </span>
    ),
  },
  {
    key: "performedBy",
    label: "Performed By",
    render: (val) => (
      <div className="flex items-center gap-2" style={{ whiteSpace: "nowrap" }}>
        <User size={12} className="text-gray-500" />
        {val}
      </div>
    ),
  },
  {
    key: "status",
    label: "Status",
    render: (val) => (
      <StatusBadge $status={getStatusBadgeColor(val)}>{val}</StatusBadge>
    ),
  },
  {
    key: "cost",
    label: "Cost",
    render: (val) => (
      <span style={{ color: "#34d399", fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
        {formatCurrency(val)}
      </span>
    ),
  },
];

// ── Page Component ─────────────────────────────────────────────────
const InstrumentMaintenanceHistoryList = () => {
  const queryClient = useQueryClient();
  const { showError, showSuccess } = useNotification();

  const [filters, setFilters] = useState({
    search: "",
    type: "",
    status: "",
    dateFrom: "",
    dateTo: "",
  });
  const [openItems, setOpenItems] = useState([]);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isExportingCsv, setIsExportingCsv] = useState(false);

  const debouncedSearch = useDebounce(filters.search, 400);

  const buildQueryParams = () => {
    const params = {};
    if (filters.type) params.type = filters.type;
    if (filters.status) params.status = filters.status;
    if (debouncedSearch) params.search = debouncedSearch;
    if (filters.dateFrom) params.startDate = filters.dateFrom;
    if (filters.dateTo) params.endDate = filters.dateTo;
    return params;
  };

  const queryParams = buildQueryParams();

  const { data: groupedData, isLoading, isFetching, isError, error } =
    useGetInstrumentMaintenanceGrouped(queryParams);
  const { data: typesData } = useGetInstrumentMaintenanceTypes();
  const { data: statusesData } = useGetInstrumentMaintenanceStatuses();

  const responseData = groupedData?.data?.data || {};
  const groups = useMemo(() => responseData.groups || [], [responseData.groups]);
  const totalGroups = responseData.totalGroups || 0;
  const totalRecords = responseData.totalRecords || 0;
  const totalCost = responseData.totalCost || 0;
  const maintenanceTypes = typesData?.data?.data || [];
  const maintenanceStatuses = statusesData?.data?.data || [];

  useEffect(() => {
    if (isError && error) {
      showError(
        INSTRUMENT_MAINTENANCE_MESSAGES.LIST.LOAD_ERROR.title,
        error?.message || INSTRUMENT_MAINTENANCE_MESSAGES.LIST.LOAD_ERROR.message
      );
    }
  }, [isError, error, showError]);

  const handleSearch = useCallback((e) => { setFilters((p) => ({ ...p, search: e.target.value })); }, []);
  const handleTypeFilter = useCallback((value) => { setFilters((p) => ({ ...p, type: value })); }, []);
  const handleStatusFilter = useCallback((value) => { setFilters((p) => ({ ...p, status: value })); }, []);
  const handleDateFromFilter = useCallback((e) => { setFilters((p) => ({ ...p, dateFrom: e.target.value })); }, []);
  const handleDateToFilter = useCallback((e) => { setFilters((p) => ({ ...p, dateTo: e.target.value })); }, []);
  const handleResetFilters = useCallback(() => { setFilters({ search: "", type: "", status: "", dateFrom: "", dateTo: "" }); }, []);
  const handleRefresh = useCallback(() => { queryClient.invalidateQueries({ queryKey: ["InstrumentMaintenanceGrouped"] }); }, [queryClient]);
  const handleExpandAll = useCallback(() => { setOpenItems(groups.map((_, i) => `group-${i}`)); }, [groups]);
  const handleCollapseAll = useCallback(() => { setOpenItems([]); }, []);
  const handleExportCSV = useCallback(async () => {
    try {
      setIsExportingCsv(true);
      const exportParams = {
        ...queryParams,
        limit: 5000,
      };

      const response = await ExportInstrumentMaintenanceHistoryCsvService(exportParams);
      const blob = new Blob([response.data], { type: "text/csv;charset=utf-8" });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      const contentDisposition = response.headers["content-disposition"] || "";
      const fileNameMatch = contentDisposition.match(/filename="?([^";]+)"?/i);
      const fileName = fileNameMatch?.[1] || `instrument-maintenance-history-${Date.now()}.csv`;

      link.href = downloadUrl;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);

      showSuccess("Export Success", "Instrument maintenance CSV exported successfully.");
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

      const response = await ExportInstrumentMaintenanceHistoryPdfService(exportParams);
      const blob = new Blob([response.data], { type: "application/pdf" });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      const contentDisposition = response.headers["content-disposition"] || "";
      const fileNameMatch = contentDisposition.match(/filename="?([^";]+)"?/i);
      const fileName = fileNameMatch?.[1] || `instrument-maintenance-history-${Date.now()}.pdf`;

      link.href = downloadUrl;
      link.setAttribute("download", fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);

      showSuccess("Export Success", "Instrument maintenance PDF exported successfully.");
    } catch (err) {
      const message = err?.response?.data?.message || "Unable to export maintenance history to PDF.";
      showError("Export Failed", message);
    } finally {
      setIsExportingPdf(false);
    }
  }, [queryParams, showSuccess, showError]);

  return (
    <PageContainer>
      {/* THAY THẾ PAGEHEADER CŨ TẠI ĐÂY */}
      <PageHeaderCommon
        title="Instrument Maintenance"
        highlight="History"
        subtitle="Equipment maintenance records grouped by instrument / rig"
        actions={
          <div style={{ display: "flex", gap: "8px" }}>
            <TooltipProvider delayDuration={200}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline" onClick={handleExportCSV} disabled={isExportingCsv}>
                    <FileText size={16} /> {isExportingCsv ? "Exporting..." : "Export CSV"}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Export to CSV file</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="outline-accent" onClick={handleExportPDF} disabled={isExportingPdf}>
                    <Download size={16} /> {isExportingPdf ? "Exporting..." : "Export PDF"}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Export to PDF file</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        }
      />

      {/* Summary Cards - GIỮ NGUYÊN */}
      {!isLoading && !isError && (
        <StatsGrid columns={3} gap="lg" className="mb-8">
          <StatCard
            title="Instruments" value={totalGroups}
            icon={<Anchor className="w-4 h-4" />}
            sub="Assets with maintenance records"
            containerClassName="border-blue-500/20 hover:border-blue-500/40 hover:shadow-[0_12px_32px_rgba(59,130,246,0.14)]"
            iconContainerClassName="bg-blue-500/15 text-blue-500"
            valueClassName="text-blue-500"
            iconProps={{ size: 22, strokeWidth: 2.3 }}
          />
          <StatCard
            title="Total Records" value={totalRecords}
            icon={<CalendarDays className="w-4 h-4" />}
            sub="Maintenance jobs logged"
            containerClassName="border-amber-500/20 hover:border-amber-500/40 hover:shadow-[0_12px_32px_rgba(245,158,11,0.14)]"
            iconContainerClassName="bg-amber-500/15 text-amber-500"
            valueClassName="text-amber-500"
            iconProps={{ size: 22, strokeWidth: 2.3 }}
          />
          <StatCard
            title="Total Cost" value={formatCurrency(totalCost).replace("$", "")}
            icon={<DollarSign className="w-4 h-4" />}
            sub="Aggregated maintenance spending"
            containerClassName="border-emerald-500/20 hover:border-emerald-500/40 hover:shadow-[0_12px_32px_rgba(16,185,129,0.14)]"
            iconContainerClassName="bg-emerald-500/15 text-emerald-500"
            valueClassName="text-emerald-500"
            iconProps={{ size: 22, strokeWidth: 2.3 }}
          />
        </StatsGrid>
      )}

      {/* Filters - GIỮ NGUYÊN */}
      <FiltersCardWrapper>
        <FilterRow>
          <FilterGroup style={{ flex: 2 }}>
            <FilterLabel>Search</FilterLabel>
            <FilterInput
              type="text"
              placeholder="Search by description, performed by, instrument..."
              value={filters.search}
              onChange={handleSearch}
            />
          </FilterGroup>
          <FilterGroup>
            <FilterLabel>Type</FilterLabel>
            <RadixFilterSelect
              value={filters.type}
              onValueChange={handleTypeFilter}
              placeholder="All Types"
              options={maintenanceTypes.map((t) => ({ value: t, label: t }))}
            />
          </FilterGroup>
          <FilterGroup>
            <FilterLabel>Status</FilterLabel>
            <RadixFilterSelect
              value={filters.status}
              onValueChange={handleStatusFilter}
              placeholder="All Statuses"
              options={maintenanceStatuses.map((s) => ({ value: s, label: s }))}
            />
          </FilterGroup>
        </FilterRow>

        <FilterRow>
          <FilterGroup>
            <FilterLabel>Date From</FilterLabel>
            <FilterInput type="date" value={filters.dateFrom} onChange={handleDateFromFilter} />
          </FilterGroup>
          <FilterGroup>
            <FilterLabel>Date To</FilterLabel>
            <FilterInput type="date" value={filters.dateTo} onChange={handleDateToFilter} />
          </FilterGroup>
        </FilterRow>

        <FiltersCardActions>
          <Button variant="outline" onClick={handleResetFilters}>
            <X size={14} /> Clear
          </Button>
          <Button variant="info" onClick={handleRefresh} disabled={isFetching}>
            <RefreshCw size={14} className={isFetching ? "animate-spin" : ""} />
            {isFetching ? "Loading..." : "Refresh"}
          </Button>
        </FiltersCardActions>
      </FiltersCardWrapper>

      {/* Main Content - GIỮ NGUYÊN ACCORDION VÀ LOGIC GỐC */}
      {isLoading ? (
        <LoadingContainer><LoadingSpinner /></LoadingContainer>
      ) : isError ? (
        <EmptyState>
          <Anchor />
          <h3>{INSTRUMENT_MAINTENANCE_MESSAGES.LIST.LOAD_ERROR.title}</h3>
          <p>{error?.message}</p>
          <Button variant="outline" onClick={handleRefresh} className="mt-4">
            <RefreshCw size={16} /> Try Again
          </Button>
        </EmptyState>
      ) : groups.length === 0 ? (
        <EmptyState>
          <CalendarDays />
          <h3>{INSTRUMENT_MAINTENANCE_MESSAGES.LIST.EMPTY.title}</h3>
          <p>{INSTRUMENT_MAINTENANCE_MESSAGES.LIST.EMPTY.message}</p>
        </EmptyState>
      ) : (
        <>
          <AccordionControls>
            <span style={{ fontSize: "13px", color: "hsl(var(--foreground))", marginRight: "auto" }}>
              Showing {groups.length} instrument{groups.length !== 1 ? "s" : ""}
            </span>
            <Button variant="ghost" size="sm" onClick={handleExpandAll}>
              <ChevronsUpDown size={14} /> Expand All
            </Button>
            <Button variant="ghost" size="sm" onClick={handleCollapseAll}>
              <ChevronsDownUp size={14} /> Collapse All
            </Button>
          </AccordionControls>

          <Accordion.Root type="multiple" value={openItems} onValueChange={setOpenItems}>
            <AccordionRoot>
              {groups.map((group, index) => {
                const { instrument, records, statusSummary, totalRecords: groupTotal, totalCost: groupCost } = group;
                const itemValue = `group-${index}`;

                return (
                  <Accordion.Item key={instrument.id || index} value={itemValue} asChild>
                    <AccordionItem data-state={openItems.includes(itemValue) ? "open" : "closed"}>
                      <Accordion.Trigger asChild>
                        <AccordionTrigger data-state={openItems.includes(itemValue) ? "open" : "closed"}>
                          <InstrumentInfo>
                            <InstrumentIcon><Anchor size={22} /></InstrumentIcon>
                            <InstrumentDetails>
                              <InstrumentName>{instrument.name}</InstrumentName>
                              <InstrumentType>
                                <Layers size={12} />
                                {instrument.type}
                                {instrument.location && (
                                  <>
                                    <span style={{ color: "hsl(var(--foreground))" }}>·</span>
                                    <MapPin size={12} />
                                    {instrument.location}
                                  </>
                                )}
                              </InstrumentType>
                            </InstrumentDetails>
                          </InstrumentInfo>

                          <StatusPillsWrapper>
                            <StatusPills>
                              {Object.entries(statusSummary).map(([status, count]) => (
                                <StatusPill key={status} $status={status}>
                                  {count} {status}
                                </StatusPill>
                              ))}
                            </StatusPills>
                          </StatusPillsWrapper>

                          <StatsGrid columns={2} gap="sm" className="hidden md:grid w-auto shrink-0">
                            <StatCard
                              variant="compact" title="Records" value={groupTotal}
                              containerClassName="p-3 border-slate-500/30 bg-background min-w-[110px]"
                              titleClassName="text-[10px]" valueClassName="text-lg"
                            />
                            <StatCard
                              variant="compact" title="Total Cost" value={formatCurrency(groupCost)}
                              containerClassName="p-3 border-slate-500/30 bg-background min-w-[120px]"
                              titleClassName="text-[10px]" valueClassName="text-lg text-emerald-400"
                            />
                          </StatsGrid>

                          <ChevronIcon><ChevronDown size={16} /></ChevronIcon>
                        </AccordionTrigger>
                      </Accordion.Trigger>

                      <Accordion.Content asChild>
                        <AccordionContent data-state={openItems.includes(itemValue) ? "open" : "closed"}>
                          <AccordionContentInner>
                            {records.length === 0 ? (
                              <p className="text-gray-500 text-sm text-center py-4">
                                No maintenance records found.
                              </p>
                            ) : (
                              <CardContainerReponsive
                                columns={MINI_TABLE_COLUMNS}
                                data={records}
                                keyField="id"
                              />
                            )}
                          </AccordionContentInner>
                        </AccordionContent>
                      </Accordion.Content>
                    </AccordionItem>
                  </Accordion.Item>
                );
              })}
            </AccordionRoot>
          </Accordion.Root>
        </>
      )}
    </PageContainer>
  );
};

export default InstrumentMaintenanceHistoryList;