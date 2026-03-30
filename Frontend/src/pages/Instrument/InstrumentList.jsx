import React, { useState, useCallback, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  Pencil,
  Trash2,
  Plus,
  RefreshCw,
  Anchor,
  X,
  UserPlus,
  MapPin,
  Users,
  Building,
  Box,
  Lock,
  Fuel,
} from "lucide-react";
import Pagination from "@/components/common/Pagination";
import { useDebounce } from "@/hooks/useDebounce";
import { FilterSelect } from "@/components/common/FilterSelect";
import { TooltipCommon } from "@/components/common/Tooltip";
import OilTankGauge from "@/components/Oil/OilTankGauge";
import { useOilVolumeSocket } from "@/hooks/SupervisorHooks/useOilTransaction";
import {
  useGetInstruments,
  useGetInstrumentTypes,
  useGetInstrumentStatuses,
  useGetLocations,
} from "@/hooks/InstrumentHooks/useInstrument";
import { useModalGroup, useModal } from "@/hooks/useModal";
import { useNotification } from "@/components/common/NotificationStack";
import { INSTRUMENT_MESSAGES } from "@/messages/toastConstants";

// Import PageHeader mới
import PageHeaderCommon from "@/components/common/PageHeader";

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
  CardGrid,
  InstrumentCard,
  CardHeader,
  CardHeaderContent,
  CardTitle,
  CardCode,
  CardBody,
  CardInfoRow,
  CardMetaRow,
  CardFooter,
  CardActions,
  TypeBadge,
  StatusBadge,
  EmptyState,
  LoadingContainer,
  LoadingSpinner,
  EngineerCountBadge,
  PaginationWrapper,
} from "./styles/Instrument.styled";

// Modal Components
import InstrumentDetailModal from "./InstrumentDetailModal";
import InstrumentFormModal from "./InstrumentFormModal";
import InstrumentDecommissionModal from "./InstrumentDecommissionModal";
import AssignEngineerModal from "./AssignEngineerModal";
import AssignOilPumpModal from "./AssignOilPumpModal";
import ManualReportModal from "./ManualReportModal";

// Store for permission check
import { useUserStore } from "@/store/UserStore";

// Incident hook for manual report
import { useReportManualIncident } from "@/hooks/SupervisorHooks/useIncident";

// Maintenance display utilities
import { getMaintenanceCategory } from "@/messages/incidentConstants";

const InstrumentList = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { showError } = useNotification();
  const modals = useModalGroup();

  // Socket listener for real-time oil volume updates
  useOilVolumeSocket();
  
  // Separate modal for assign (not in useModalGroup)
  const assignModal = useModal();

  // Modal for assign oil pump
  const oilPumpModal = useModal();

  // Modal for manual fault report (Supervisor + Engineer)
  const reportFaultModal = useModal();

  // Manual fault report mutation
  const { mutate: reportFault, isPending: isReportingFault } = useReportManualIncident();

  // Get user permissions from store
  const user = useUserStore((state) => state.user);
  const permissions = user?.permissions || [];
  const userRole = user?.role || "";

  // Check if user is Admin (has "ALL" permission)
  const isAdmin = permissions.includes("ALL") || userRole === "Admin";
  const isSupervisor = userRole === "Supervisor";
  const isEngineer = userRole === "Engineer";
  const canReportFault = isSupervisor || isEngineer;

  // Permission checks
  const canCreate = isAdmin || permissions.includes("CREATE_INSTRUMENT");
  const canUpdate = isAdmin || isSupervisor || permissions.includes("UPDATE_INSTRUMENT");
  const canDecommission = isAdmin || permissions.includes("DELETE_INSTRUMENT");
  const canAssign = isAdmin || isSupervisor || permissions.includes("ASSIGN_INSTRUMENT_ENGINEER");

  // Local state cho filters & pagination
  const [filters, setFilters] = useState({
    status: "",
    type: "",
    location: "",
    search: "",
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(9); // 9 = 3x3 cards

  // Debounce search để tránh gọi API mỗi keystroke
  const debouncedSearch = useDebounce(filters.search, 400);

  // Build query params - dùng debouncedSearch thay vì filters.search
  const queryParams = {
    page,
    limit: pageSize,
    ...(filters.status && { status: filters.status }),
    ...(filters.type && { type: filters.type }),
    ...(filters.location && { location: filters.location }),
    ...(debouncedSearch && { search: debouncedSearch }),
  };

  // TanStack Query hooks
  const {
    data: instrumentData,
    isLoading,
    isFetching,
    isError,
    error,
  } = useGetInstruments(queryParams);

  const { data: typesData } = useGetInstrumentTypes();
  const { data: statusesData } = useGetInstrumentStatuses();
  const { data: locationsData } = useGetLocations();

  // Lấy data từ response
  const instruments = instrumentData?.data?.data?.items || [];
  const pagination = instrumentData?.data?.data?.pagination || {
    page: 1,
    limit: 9,
    total: 0,
    totalPages: 0,
  };
  const types = typesData?.data || [];
  const statuses = statusesData?.data || [];
  const locations = locationsData?.data || [];

  // Show error toast when fetch fails
  useEffect(() => {
    if (isError && error) {
      showError(
        INSTRUMENT_MESSAGES.LIST.LOAD_ERROR.title,
        error?.message || INSTRUMENT_MESSAGES.LIST.LOAD_ERROR.message,
      );
    }
  }, [isError, error, showError]);

  // Handlers - Filter
  const handleSearch = useCallback((e) => {
    setFilters((prev) => ({ ...prev, search: e.target.value }));
    setPage(1);
  }, []);

  const handleStatusFilter = useCallback((value) => {
    setFilters((prev) => ({ ...prev, status: value }));
    setPage(1);
  }, []);

  const handleTypeFilter = useCallback((value) => {
    setFilters((prev) => ({ ...prev, type: value }));
    setPage(1);
  }, []);

  const handleLocationFilter = useCallback((value) => {
    setFilters((prev) => ({ ...prev, location: value }));
    setPage(1);
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters({ status: "", type: "", location: "", search: "" });
    setPage(1);
  }, []);

  const handleRefresh = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["Instruments"] });
  }, [queryClient]);

  // Handler cho pagination
  const handlePageChange = useCallback((newPage) => {
    setPage(newPage);
  }, []);

  const handlePageSizeChange = useCallback((newPageSize) => {
    setPageSize(newPageSize);
    setPage(1);
  }, []);

  // Handler cho Assign Engineer modal (called from Detail modal)
  const handleOpenAssign = useCallback((instrument) => {
    modals.view.close();
    assignModal.open(instrument);
  }, [modals, assignModal]);

  // Handler cho Report Fault modal (Supervisor + Engineer — called from Detail modal)
  const handleOpenReportFault = useCallback((instrument) => {
    modals.view.close();
    reportFaultModal.open(instrument);
  }, [modals, reportFaultModal]);

  // Submit manual fault report — Engineer goes to Real-time Alerts, Supervisor to Action Approval
  const handleReportFaultSubmit = useCallback((formData) => {
    reportFault(formData, {
      onSuccess: () => {
        reportFaultModal.close();
        const rolePath = user?.role?.toLowerCase() || "supervisor";
        const targetPath = user?.role === "Engineer"
          ? `/${rolePath}/realtime-alerts`
          : `/${rolePath}/action-approval`;
        navigate(targetPath);
      },
    });
  }, [reportFault, reportFaultModal, navigate, user]);

  return (
    <PageContainer>
      {/* SỬA HEADER TẠI ĐÂY - GIỮ NGUYÊN ACTIONS CỦA ÔNG */}
      <PageHeaderCommon
        title="Instrument"
        highlight="Management"
        subtitle="Full monitoring and real-time tracking for all technical assets"
        actions={
          <div className="flex gap-2">
            {(isAdmin || isSupervisor) && (
              <Button
                variant="outline"
                size="lg"
                onClick={() => oilPumpModal.open()}
              >
                <Fuel size={18} />
                Assign Oil Pump
              </Button>
            )}

            {canCreate && (
              <Button
                variant="primary-blue"
                size="lg"
                onClick={() => modals.create.open()}
              >
                <Plus size={18} />
                Add Instrument
              </Button>
            )}
          </div>
        }
      />

      {/* Filters - GIỮ NGUYÊN 100% */}
      <FilterSection>
        <FilterGroup $index={0} style={{ flex: 2 }}>
          <FilterLabel>Search</FilterLabel>
          <FilterInput
            type="text"
            placeholder="Search by name, code, or manufacturer..."
            value={filters.search}
            onChange={handleSearch}
          />
        </FilterGroup>

        <FilterGroup $index={1}>
          <FilterLabel>Type</FilterLabel>
          <FilterSelect
            value={filters.type}
            onValueChange={handleTypeFilter}
            placeholder="All Types"
            options={types.map((t) => ({
              value: typeof t === 'string' ? t : (t.value || t.name),
              label: typeof t === 'string' ? t : (t.label || t.name),
            }))}
          />
        </FilterGroup>

        <FilterGroup $index={2}>
          <FilterLabel>Status</FilterLabel>
          <FilterSelect
            value={filters.status}
            onValueChange={handleStatusFilter}
            placeholder="All Statuses"
            options={statuses.map((s) => ({
              value: typeof s === 'string' ? s : (s.value || s.name),
              label: typeof s === 'string' ? s : (s.label || s.name),
            }))}
          />
        </FilterGroup>

        <FilterGroup $index={3}>
          <FilterLabel>Location</FilterLabel>
          <FilterSelect
            value={filters.location}
            onValueChange={handleLocationFilter}
            placeholder="All Locations"
            options={locations.map((l) => ({
              value: typeof l === 'string' ? l : (l.value || l.name),
              label: typeof l === 'string' ? l : (l.label || l.name),
            }))}
          />
        </FilterGroup>

        <FilterGroup $index={4} style={{ flex: "none" }}>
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

      {/* Card Grid - GIỮ NGUYÊN 100% */}
      {isLoading ? (
        <LoadingContainer>
          <LoadingSpinner />
        </LoadingContainer>
      ) : isError ? (
        <EmptyState>
          <Anchor />
          <h3>{INSTRUMENT_MESSAGES.LIST.LOAD_ERROR.title}</h3>
          <p>{error?.message}</p>
          <Button variant="outline" onClick={handleRefresh} className="mt-4">
            <RefreshCw size={16} />
            Try Again
          </Button>
        </EmptyState>
      ) : instruments.length === 0 ? (
        <EmptyState>
          <Anchor />
          <h3>{INSTRUMENT_MESSAGES.LIST.EMPTY.title}</h3>
          <p>{INSTRUMENT_MESSAGES.LIST.EMPTY.message}</p>
        </EmptyState>
      ) : (
        <>
          <CardGrid>
            {instruments.map((instrument, index) => (
              <InstrumentCard key={instrument.id} $index={index} style={instrument.status === "Decommissioned" ? { opacity: 0.55 } : undefined}>
                {/* Card Header — gradient by type */}
                <CardHeader $type={instrument.type}>
                  <CardHeaderContent>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "8px" }}>
                      <div>
                        <TooltipCommon text={instrument.name} side="top">
                          <CardTitle>{instrument.name}</CardTitle>
                        </TooltipCommon>
                        <CardCode>{instrument.instrumentId}</CardCode>
                      </div>
                      <TypeBadge>{instrument.type}</TypeBadge>
                    </div>
                  </CardHeaderContent>
                </CardHeader>

                {/* Card Body */}
                <CardBody>
                  <CardInfoRow>
                    <MapPin />
                    <TooltipCommon text={instrument.location} side="top">
                      <span style={{ display: "block", width: "100%", minWidth: 0 }}>
                        {instrument.location}
                      </span>
                    </TooltipCommon>
                  </CardInfoRow>

                  {instrument.manufacturer && (
                    <CardInfoRow>
                      <Building />
                      <TooltipCommon
                        text={`${instrument.manufacturer}${instrument.model ? ` — ${instrument.model}` : ""}`}
                        side="top"
                      >
                        <span style={{ display: "block", width: "100%", minWidth: 0 }}>
                          {instrument.manufacturer}{instrument.model ? ` — ${instrument.model}` : ""}
                        </span>
                      </TooltipCommon>
                    </CardInfoRow>
                  )}

                  <CardMetaRow>
                    <StatusBadge $status={instrument.status}>
                      {instrument.status}
                    </StatusBadge>

                    {instrument.status === "Maintenance" && instrument.activeIncidentStatus && (() => {
                      const category = getMaintenanceCategory(instrument.activeIncidentStatus);
                      if (!category) return null;
                      return (
                        <span
                          style={{
                            fontSize: "11px",
                            padding: "2px 8px",
                            borderRadius: "4px",
                            backgroundColor: category.bg,
                            color: category.color,
                            border: `1px solid ${category.border}`,
                            fontWeight: 500,
                          }}
                        >
                          {category.shortLabel}
                        </span>
                      );
                    })()}

                    <EngineerCountBadge
                      $count={instrument.assignedEngineers?.length || 0}
                      title={
                        instrument.assignedEngineers?.length > 0
                          ? instrument.assignedEngineers.map((e) => e.name).join(", ")
                          : "No engineers assigned"
                      }
                    >
                      <Users size={12} />
                      {instrument.assignedEngineers?.length || 0}
                    </EngineerCountBadge>
                  </CardMetaRow>

                  {/* Oil Tank Gauge */}
                  {instrument.tankCapacity > 0 && (
                    <div style={{ marginTop: "10px" }}>
                      <OilTankGauge
                        currentVolume={instrument.currentOilVolume || 0}
                        capacity={instrument.tankCapacity}
                        compact
                      />
                    </div>
                  )}
                </CardBody>

                {/* Card Footer — Actions */}
                <CardFooter>
                  <CardActions>
                    <TooltipProvider delayDuration={200}>
                      {/* View */}
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="info"
                            size="icon-sm"
                            onClick={() => modals.view.open(instrument.instrumentId)}
                          >
                            <Eye size={16} />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>View Details</TooltipContent>
                      </Tooltip>

                      {/* Edit — blocked during Maintenance lockdown */}
                      {canUpdate && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span>
                              <Button
                                variant="success"
                                size="icon-sm"
                                onClick={() => modals.edit.open(instrument)}
                                disabled={instrument.status === "Maintenance"}
                              >
                                {instrument.status === "Maintenance" ? <Lock size={16} /> : <Pencil size={16} />}
                              </Button>
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>
                            {instrument.status === "Maintenance" ? "Locked — Active incident" : "Edit"}
                          </TooltipContent>
                        </Tooltip>
                      )}

                      {/* Assign Engineer — blocked during Maintenance lockdown */}
                      {canAssign && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span>
                              <Button
                                variant="default"
                                size="icon-sm"
                                onClick={() => assignModal.open(instrument)}
                                disabled={instrument.status === "Maintenance"}
                              >
                                {instrument.status === "Maintenance" ? <Lock size={16} /> : <UserPlus size={16} />}
                              </Button>
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>
                            {instrument.status === "Maintenance" ? "Locked — Active incident" : "Assign Engineer"}
                          </TooltipContent>
                        </Tooltip>
                      )}

                      {/* Decommission — blocked during Maintenance lockdown */}
                      {canDecommission && instrument.status !== "Decommissioned" && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span>
                              <Button
                                variant="destructive"
                                size="icon-sm"
                                onClick={() => modals.delete.open(instrument)}
                                disabled={instrument.status === "Maintenance"}
                              >
                                {instrument.status === "Maintenance" ? <Lock size={16} /> : <Trash2 size={16} />}
                              </Button>
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>
                            {instrument.status === "Maintenance" ? "Locked — Active incident" : "Decommission"}
                          </TooltipContent>
                        </Tooltip>
                      )}

                      {/* View 3D */}
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon-sm"
                            onClick={() => navigate(`/${user.role.toLowerCase()}/instrument-3d-viewer`, {
                              state: { instrument }
                            })}
                          >
                            <Box size={16} />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>View 3D Model</TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </CardActions>
                </CardFooter>
              </InstrumentCard>
            ))}
          </CardGrid>

          <PaginationWrapper>
            <Pagination
              currentPage={page}
              totalPages={pagination.totalPages}
              totalItems={pagination.total}
              pageSize={pageSize}
              onPageChange={handlePageChange}
              onPageSizeChange={handlePageSizeChange}
              itemLabel="instruments"
            />
          </PaginationWrapper>
        </>
      )}

      {/* Modals - GIỮ NGUYÊN 100% */}
      <InstrumentDetailModal
        isOpen={modals.view.isOpen}
        instrumentId={modals.view.data}
        onClose={modals.view.close}
        onEdit={canUpdate ? (instrument) => {
          modals.view.close();
          modals.edit.open(instrument);
        } : undefined}
        onAssignEngineer={canAssign ? handleOpenAssign : undefined}
        onReportFault={canReportFault ? handleOpenReportFault : undefined}
        canEdit={canUpdate}
        canAssign={canAssign}
        canReportFault={canReportFault}
      />

      {(canCreate || canUpdate) && (
        <InstrumentFormModal
          isOpen={modals.create.isOpen || modals.edit.isOpen}
          mode={modals.edit.isOpen ? "edit" : "create"}
          instrument={modals.edit.data}
          onClose={() => {
            modals.create.close();
            modals.edit.close();
          }}
        />
      )}

      {canDecommission && (
        <InstrumentDecommissionModal
          isOpen={modals.delete.isOpen}
          instrument={modals.delete.data}
          onClose={modals.delete.close}
        />
      )}

      {canAssign && (
        <AssignEngineerModal
          isOpen={assignModal.isOpen}
          instrument={assignModal.data}
          onClose={assignModal.close}
        />
      )}

      {canReportFault && (
        <ManualReportModal
          isOpen={reportFaultModal.isOpen}
          instrument={reportFaultModal.data}
          onClose={reportFaultModal.close}
          onSubmit={handleReportFaultSubmit}
          isLoading={isReportingFault}
        />
      )}

      {(isAdmin || isSupervisor) && (
        <AssignOilPumpModal
          isOpen={oilPumpModal.isOpen}
          onClose={oilPumpModal.close}
        />
      )}
    </PageContainer>
  );
};

export default InstrumentList;