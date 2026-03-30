import { useState } from "react";
import {
  Filter,
  RefreshCw,
  AlertTriangle,
  Eye,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Pagination from "@/components/common/Pagination";
import PageHeader from "@/components/common/PageHeader";
import CardContainerReponsive from "@/components/common/CardContainerReponsive";
import { FilterSelect } from "@/components/common/FilterSelect";
import { useDebounce } from "@/hooks/useDebounce";
import {
  useGetIncidents,
  useIncidentFilters,
} from "@/hooks/SupervisorHooks/useIncident";
import {
  INCIDENT_STATUS,
  INCIDENT_SEVERITY,
  INCIDENT_TYPE_LABELS,
} from "@/messages/incidentConstants";
import { formatDateTime } from "@/utils/FormatDate";
import { IncidentStatusBadge, IncidentSeverityBadge } from "./IncidentStatusBadge";
import IncidentDetailModal from "./IncidentDetailModal";

import {
  PageContainer,
  FilterSection,
  FilterGroup,
  FilterLabel,
  FilterInput,
  ActionGroup,
} from "@/pages/Equipment/styles/Equipment.styled";

const IncidentList = () => {
  const [showFilters, setShowFilters]             = useState(true);
  const [selectedIncident, setSelectedIncident]   = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const { filters, updateFilter, resetFilters, setPage } = useIncidentFilters();

  const debouncedIncidentId   = useDebounce(filters.incidentId, 500);
  const debouncedInstrumentId = useDebounce(filters.instrumentId, 500);

  const queryParams = {
    page:     filters.page,
    pageSize: filters.pageSize,
    ...(debouncedIncidentId   && { incidentId:   debouncedIncidentId }),
    ...(debouncedInstrumentId && { instrumentId: debouncedInstrumentId }),
    ...(filters.status    && { status:    filters.status }),
    ...(filters.severity  && { severity:  filters.severity }),
    ...(filters.type      && { type:      filters.type }),
    ...(filters.startDate && { startDate: filters.startDate }),
    ...(filters.endDate   && { endDate:   filters.endDate }),
  };

  const { data, isLoading, isFetching, refetch } = useGetIncidents(queryParams);

  const incidents  = data?.items || [];
  const pagination = data?.pagination || { page: 1, totalPages: 1, totalItems: 0 };

  const handleViewDetail = (incident) => {
    setSelectedIncident(incident);
    setIsDetailModalOpen(true);
  };

  // ── Columns với width cố định tổng = 100% ─────────────────────
  const columns = [
    {
      key: "incidentId",
      label: "Incident ID",
      width: "10%",
      render: (val) => (
        <span style={{ fontFamily: "monospace", color: "#60a5fa" }}>{val}</span>
      ),
    },
    {
      key: "instrumentName",
      label: "Instrument",
      width: "17%",
      render: (_, row) => (
        <div>
          <div style={{ fontWeight: 500 }}>{row.instrumentName}</div>
          <div style={{ fontSize: "12px", color: "#9ca3af" }}>{row.instrumentId}</div>
        </div>
      ),
    },
    {
      key: "type",
      label: "Type",
      width: "15%",
      render: (val) => INCIDENT_TYPE_LABELS[val] || val,
    },
    {
      key: "severity",
      label: "Severity",
      width: "11%",
      render: (val) => <IncidentSeverityBadge severity={val} />,
    },
    {
      key: "status",
      label: "Status",
      width: "11%",
      render: (val) => <IncidentStatusBadge status={val} />,
    },
    {
      key: "acknowledgedByName",
      label: "Assigned To",
      width: "14%",
      render: (val) =>
        val ? (
          <span style={{ color: "#60a5fa", fontSize: "13px" }}>{val}</span>
        ) : (
          <span style={{ color: "#f59e0b", fontSize: "13px", fontStyle: "italic" }}>Unassigned</span>
        ),
    },
    {
      key: "createdAt",
      label: "Created At",
      width: "14%",
      render: (val) => formatDateTime(val),
    },
    {
      key: "actions",
      label: "Actions",
      width: "8%",
      render: (_, row) => (
        <ActionGroup>
          <Button
            variant="info"
            size="icon-sm"
            onClick={() => handleViewDetail(row)}
            title="View incident details"
          >
            <Eye size={16} />
          </Button>
        </ActionGroup>
      ),
    },
  ];

  // ── Toolbar ────────────────────────────────────────────────────
  const toolbar = showFilters ? (
    <FilterSection>
      <FilterGroup $index={0} style={{ flex: 2 }}>
        <FilterLabel>Incident ID</FilterLabel>
        <FilterInput
          type="text"
          placeholder="Search by ID..."
          value={filters.incidentId}
          onChange={(e) => updateFilter("incidentId", e.target.value)}
        />
      </FilterGroup>

      <FilterGroup $index={1}>
        <FilterLabel>Instrument ID</FilterLabel>
        <FilterInput
          type="text"
          placeholder="Search by instrument..."
          value={filters.instrumentId}
          onChange={(e) => updateFilter("instrumentId", e.target.value)}
        />
      </FilterGroup>

      <FilterGroup $index={2}>
        <FilterLabel>Status</FilterLabel>
        <FilterSelect
          value={filters.status}
          onValueChange={(value) => updateFilter("status", value)}
          placeholder="All Status"
          options={Object.values(INCIDENT_STATUS).map((s) => ({
            value: s,
            label: s.replace(/_/g, " "),
          }))}
        />
      </FilterGroup>

      <FilterGroup $index={3}>
        <FilterLabel>Severity</FilterLabel>
        <FilterSelect
          value={filters.severity}
          onValueChange={(value) => updateFilter("severity", value)}
          placeholder="All Severity"
          options={Object.values(INCIDENT_SEVERITY).map((s) => ({
            value: s,
            label: s,
          }))}
        />
      </FilterGroup>

      <FilterGroup $index={4}>
        <FilterLabel>Type</FilterLabel>
        <FilterSelect
          value={filters.type}
          onValueChange={(value) => updateFilter("type", value)}
          placeholder="All Types"
          options={Object.entries(INCIDENT_TYPE_LABELS).map(([key, label]) => ({
            value: key,
            label,
          }))}
        />
      </FilterGroup>

      <FilterGroup $index={5}>
        <FilterLabel>Start Date</FilterLabel>
        <FilterInput
          type="date"
          value={filters.startDate}
          onChange={(e) => updateFilter("startDate", e.target.value)}
        />
      </FilterGroup>

      <FilterGroup $index={6}>
        <FilterLabel>End Date</FilterLabel>
        <FilterInput
          type="date"
          value={filters.endDate}
          onChange={(e) => updateFilter("endDate", e.target.value)}
        />
      </FilterGroup>

      <FilterGroup $index={7} style={{ flex: "none" }}>
        <FilterLabel>&nbsp;</FilterLabel>
        <div className="flex gap-2">
          <Button variant="outline" onClick={resetFilters}>
            <X size={16} /> Clear
          </Button>
        </div>
      </FilterGroup>
    </FilterSection>
  ) : null;

  return (
    <PageContainer style={{ overflow: "visible" }}>
      <PageHeader
        title="Incident"
        highlight="Logs"
        subtitle="Complete incident tracking and management system"
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setShowFilters(!showFilters)}>
              <Filter size={16} />
              {showFilters ? "Hide Filters" : "Show Filters"}
            </Button>
            <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
              <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
              Refresh
            </Button>
          </div>
        }
      />

      <CardContainerReponsive
        columns={columns}
        data={incidents}
        header={toolbar}
        keyField="id"
        loading={isLoading}
        emptyText="No incidents found. Try adjusting your filters or check back later."
      />

      {!isLoading && incidents.length > 0 && (
        <Pagination
          currentPage={pagination.page}
          totalPages={pagination.totalPages}
          totalItems={pagination.totalItems}
          pageSize={filters.pageSize}
          onPageChange={setPage}
          itemLabel="incidents"
        />
      )}

      <IncidentDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => { setIsDetailModalOpen(false); setSelectedIncident(null); }}
        incident={selectedIncident}
      />
    </PageContainer>
  );
};

export default IncidentList;