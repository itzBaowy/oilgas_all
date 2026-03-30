import React, { useState, useCallback, useEffect } from "react";
import { Plus, Pencil, Trash2, RefreshCw, X, Warehouse, Boxes, Activity } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import PageHeader from "@/components/common/PageHeader";
import CardContainerReponsive from "@/components/common/CardContainerReponsive";
import { StatCard, StatsGrid } from "@/components/dashboard";
import {
  useGetWarehouses,
  useGetWarehouseStatuses,
} from "../../../hooks/AdminHooks/useWarehouse";
import { useNotification } from "@/components/common/NotificationStack";
import { WAREHOUSE_MESSAGES } from "@/messages/toastConstants";
import { Button } from "@/components/ui/button";
import { useModalGroup } from "@/hooks/useModal";
import { useUserStore } from "@/store/UserStore";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import Pagination from "../../../components/common/Pagination";
import WarehouseFormModal from "./WarehouseFormModal";
import WarehouseDeleteModal from "./WarehouseDelete";
import { FilterSelect } from "@/components/common/FilterSelect";

// Chỉ giữ styled không liên quan đến table
import {
  PageContainer,
  FilterSection,
  FilterGroup,
  FilterLabel,
  FilterInput,
  CapacityWrapper,
  CapacitySection,
  CapacityLabel,
  CapacityValue,
  CapacityBarBg,
  CapacityBar,
  TooltipTitle,
  TooltipStack,
  TooltipMetric,
  TooltipMetricLabel,
  TooltipMetricText,
  StatusBadge,
  ActionGroup,
  EmptyState,
} from "../styles/Warehouse.styled";

export default function WarehouseAdmin() {
  const queryClient = useQueryClient();
  const { showError } = useNotification();
  const modals = useModalGroup();
  const user = useUserStore((state) => state.user);
  const permissions = user?.permissions || [];

  const canCreateWarehouse =
    permissions.includes("ALL") || permissions.includes("CREATE_WAREHOUSE");
  const canEditWarehouse =
    permissions.includes("ALL") || permissions.includes("EDIT_WAREHOUSE");
  const canDeleteWarehouse =
    permissions.includes("ALL") || permissions.includes("DELETE_WAREHOUSE");

  const [filters, setFilters] = useState({ keyword: "", status: "" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const buildFilters = useCallback(() => {
    const filterObj = {};
    if (filters.status)  filterObj.status = filters.status;
    if (filters.keyword) filterObj.name   = filters.keyword;
    return Object.keys(filterObj).length > 0 ? JSON.stringify(filterObj) : undefined;
  }, [filters]);

  const queryParams = {
    page,
    pageSize,
    ...(buildFilters() && { filters: buildFilters() }),
  };

  const { data: warehouseData, isLoading, isFetching, isError, error } = useGetWarehouses(queryParams);
  const { data: statusesData } = useGetWarehouseStatuses();

  const warehouses = warehouseData?.data?.items || [];
  const pagination = {
    page:       warehouseData?.data?.currentPage || page,
    total:      warehouseData?.data?.totalItem,
    totalPages: warehouseData?.data?.totalPage,
  };
  const statuses = statusesData?.data || [];

  const totalFacilities = pagination.total;
  const totalCapacity   = warehouses.reduce((sum, w) => sum + (w.capacity || 0), 0);
  const activeLocations = warehouses.filter((w) => w.status === "ACTIVE").length;

  useEffect(() => {
    if (isError && error) {
      showError(
        WAREHOUSE_MESSAGES.LIST.LOAD_ERROR.title,
        error?.message || WAREHOUSE_MESSAGES.LIST.LOAD_ERROR.message
      );
    }
  }, [isError, error, showError]);

  const handleSearch        = useCallback((e) => { setFilters((p) => ({ ...p, keyword: e.target.value })); setPage(1); }, []);
  const handleStatusFilter  = useCallback((value) => { setFilters((p) => ({ ...p, status: value })); setPage(1); }, []);
  const handleResetFilters  = useCallback(() => { setFilters({ keyword: "", status: "" }); setPage(1); }, []);
  const handleRefresh       = useCallback(() => { queryClient.invalidateQueries({ queryKey: ["warehouses"] }); }, [queryClient]);
  const handlePageChange    = useCallback((newPage) => setPage(newPage), []);
  const handlePageSizeChange = useCallback((newPageSize) => { setPageSize(newPageSize); setPage(1); }, []);

  // ── Columns ────────────────────────────────────────────────────
  const columns = [
    {
      key: "warehouseId",
      label: "Warehouse Id",
      render: (val) => (
        <TooltipProvider delayDuration={200}>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="font-mono text-cyan-400 cursor-help">{val}</span>
            </TooltipTrigger>
            <TooltipContent><p className="font-mono">{val}</p></TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
    },
    {
      key: "name",
      label: "Name",
      render: (val) => (
        <TooltipProvider delayDuration={200}>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="cursor-help text-foreground font-medium">{val}</span>
            </TooltipTrigger>
            <TooltipContent><p>{val}</p></TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
    },
    {
      key: "location",
      label: "Location",
      render: (val) => (
        <TooltipProvider delayDuration={200}>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="cursor-help text-foreground font-medium">{val}</span>
            </TooltipTrigger>
            <TooltipContent><p>{val}</p></TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
    },
    {
      key: "capacity",
      label: "Capacity",
      render: (_, row) => {
        const equipmentUsagePercent = row?.usagePercentage || 0;
        const oilUsagePercent = row?.oilCapacity > 0
          ? parseFloat((((row?.currentOilVolume || 0) / row.oilCapacity) * 100).toFixed(1))
          : 0;
        return (
          <TooltipProvider delayDuration={200}>
            <Tooltip>
              <TooltipTrigger asChild>
                <CapacityWrapper>
                  <CapacitySection $withSpacing>
                    <CapacityLabel className="cursor-help">Equipment</CapacityLabel>
                    <CapacityValue className="cursor-help">
                      {row?.totalQuantity?.toLocaleString() || 0} / {row?.capacity?.toLocaleString()} Units
                    </CapacityValue>
                    <CapacityBarBg>
                      <CapacityBar $percent={equipmentUsagePercent} />
                    </CapacityBarBg>
                  </CapacitySection>

                  <CapacitySection>
                    <CapacityLabel className="cursor-help">Oil</CapacityLabel>
                    <CapacityValue className="cursor-help">
                      {(row?.currentOilVolume || 0).toLocaleString()} / {(row?.oilCapacity || 50000).toLocaleString()} Liters
                    </CapacityValue>
                    <CapacityBarBg>
                      <CapacityBar $percent={oilUsagePercent} $isOil={true} />
                    </CapacityBarBg>
                  </CapacitySection>
                </CapacityWrapper>
              </TooltipTrigger>
              <TooltipContent>
                <div>
                  <TooltipTitle>Capacity Usage</TooltipTitle>
                  <TooltipStack>
                    <TooltipMetric>
                      <TooltipMetricLabel>Equipment</TooltipMetricLabel>
                      <TooltipMetricText>
                        {equipmentUsagePercent.toFixed(1)}% used — {row?.totalQuantity?.toLocaleString() || 0} of {row?.capacity?.toLocaleString()} units
                      </TooltipMetricText>
                    </TooltipMetric>
                    <TooltipMetric>
                      <TooltipMetricLabel>Oil</TooltipMetricLabel>
                      <TooltipMetricText>
                        {oilUsagePercent.toFixed(1)}% used — {(row?.currentOilVolume || 0).toLocaleString()} of {(row?.oilCapacity || 50000).toLocaleString()} liters
                      </TooltipMetricText>
                    </TooltipMetric>
                  </TooltipStack>
                </div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        );
      },
    },
    {
      key: "status",
      label: "Status",
      render: (val) => <StatusBadge $status={val}>{val}</StatusBadge>,
    },
    {
      key: "description",
      label: "Description",
      render: (val) => (
        <TooltipProvider delayDuration={200}>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="cursor-help text-foreground text-sm">{val}</span>
            </TooltipTrigger>
            <TooltipContent>
              <p className="max-w-xs">{val || "No description"}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (_, row) => (
        <ActionGroup>
          <TooltipProvider delayDuration={200}>
            {canEditWarehouse && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="success" size="icon-sm" onClick={() => modals.edit.open(row)}>
                    <Pencil size={16} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Edit Warehouse</TooltipContent>
              </Tooltip>
            )}

            {canDeleteWarehouse && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="destructive" size="icon-sm" onClick={() => modals.delete.open(row)}>
                    <Trash2 size={16} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Delete Warehouse</TooltipContent>
              </Tooltip>
            )}
          </TooltipProvider>
        </ActionGroup>
      ),
    },
  ];

  // ── Toolbar ────────────────────────────────────────────────────
  const toolbar = (
    <FilterSection>
      <FilterGroup style={{ flex: 2 }}>
        <FilterLabel>Search</FilterLabel>
        <FilterInput
          type="text"
          placeholder="Search by warehouse name or location..."
          value={filters.keyword}
          onChange={handleSearch}
        />
      </FilterGroup>

      <FilterGroup>
        <FilterLabel>Status</FilterLabel>
        <FilterSelect
          value={filters.status}
          onValueChange={handleStatusFilter}
          placeholder="All Statuses"
          options={statuses.map((s) => ({ value: s.value, label: s.label }))}
        />
      </FilterGroup>

      <FilterGroup style={{ flex: "none" }}>
        <FilterLabel>&nbsp;</FilterLabel>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleResetFilters}>
            <X size={16} /> Clear
          </Button>
          <Button variant="info" onClick={handleRefresh} disabled={isFetching}>
            <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
            {isFetching ? "Loading..." : "Refresh"}
          </Button>
        </div>
      </FilterGroup>
    </FilterSection>
  );

  return (
    <PageContainer>
      <PageHeader
        title="Warehouse"
        highlight="Management"
        subtitle="Manage warehouses and storage facilities"
        actions={
          canCreateWarehouse ? (
            <Button variant="primary-blue" size="lg" onClick={() => modals.create.open()}>
              <Plus size={18} /> Add Warehouse
            </Button>
          ) : null
        }
      />

      <StatsGrid columns={3} gap="lg" className="mb-8">
        <StatCard
          title="Total Facilities"
          value={totalFacilities}
          sub="Warehouses in current result set"
          icon={<Warehouse className="h-5 w-5" />}
          containerClassName="border-blue-500/20 hover:border-blue-500/40 hover:shadow-[0_12px_32px_rgba(59,130,246,0.14)]"
          iconContainerClassName="bg-blue-500/15 text-blue-500"
          valueClassName="text-blue-500"
          iconProps={{ size: 22, strokeWidth: 2.3 }}
        />
        <StatCard
          title="Total Capacity (Page)"
          value={`${totalCapacity.toLocaleString()} Units`}
          sub="Combined equipment storage capacity"
          icon={<Boxes className="h-5 w-5" />}
          containerClassName="border-amber-500/20 hover:border-amber-500/40 hover:shadow-[0_12px_32px_rgba(245,158,11,0.14)]"
          iconContainerClassName="bg-amber-500/15 text-amber-500"
          valueClassName="text-amber-500"
          iconProps={{ size: 22, strokeWidth: 2.3 }}
        />
        <StatCard
          title="Active Locations (Page)"
          value={activeLocations}
          sub="Warehouses currently operational"
          icon={<Activity className="h-5 w-5" />}
          containerClassName="border-emerald-500/20 hover:border-emerald-500/40 hover:shadow-[0_12px_32px_rgba(16,185,129,0.14)]"
          iconContainerClassName="bg-emerald-500/15 text-emerald-500"
          valueClassName="text-emerald-500"
          iconProps={{ size: 22, strokeWidth: 2.3 }}
        />
      </StatsGrid>

      {/* ── CardContainerReponsive thay toàn bộ TableContainer cũ ── */}
      <CardContainerReponsive
        columns={columns}
        data={warehouses}
        header={toolbar}
        keyField="id"
        loading={isLoading}
        emptyText={WAREHOUSE_MESSAGES.LIST.EMPTY.message}
      />

      {!isLoading && warehouses.length > 0 && (
        <Pagination
          currentPage={page}
          totalPages={pagination.totalPages}
          totalItems={pagination.total}
          pageSize={pageSize}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          itemLabel="warehouses"
        />
      )}

      <WarehouseFormModal
        isOpen={modals.create.isOpen}
        onClose={modals.create.close}
        mode="create"
      />
      <WarehouseFormModal
        isOpen={modals.edit.isOpen}
        onClose={modals.edit.close}
        warehouseId={modals.edit.data?.id}
        mode="edit"
      />
      <WarehouseDeleteModal
        isOpen={modals.delete.isOpen}
        onClose={modals.delete.close}
        warehouse={modals.delete.data}
      />
    </PageContainer>
  );
}