import React, { useState, useCallback, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  Eye,
  Pencil,
  Trash2,
  Plus,
  RefreshCw,
  Package,
  X,
  UserPlus,
  Wrench,
  Zap,
} from "lucide-react";
import Pagination from "@/components/common/Pagination";
import CardContainerReponsive from "@/components/common/CardContainerReponsive";
import { useDebounce } from "@/hooks/useDebounce";
import { FilterSelect } from "@/components/common/FilterSelect";
import {
  useGetEquipments,
  useGetEquipmentTypes,
  useGetEquipmentStatuses,
} from "@/hooks/EquipmentHooks/useEquipment";
import { useModalGroup, useModal } from "@/hooks/useModal";
import { useNotification } from "@/components/common/NotificationStack";
import { EQUIPMENT_MESSAGES } from "@/messages/toastConstants";

// Import PageHeader mới có hiệu ứng
import PageHeaderCommon from "@/components/common/PageHeader";

// UI
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Styled
import {
  PageContainer,
  FilterSection,
  FilterGroup,
  FilterLabel,
  FilterInput,
  StatusBadge,
  ActionGroup,
} from "./styles/Equipment.styled";

// Modals
import EquipmentDetailModal from "./EquipmentDetailModal";
import EquipmentFormModal from "./EquipmentFormModal";
import EquipmentDeleteModal from "./EquipmentDeleteModal";
import AssignEngineerModal from "./AssignEngineerModal";
import ScheduleMaintenanceModal from "./ScheduleMaintenanceModal";
import SimulateFaultModal from "./SimulateFaultModal";

// Store
import { useUserStore } from "@/store/UserStore";

const EquipmentList = () => {
  const queryClient = useQueryClient();
  const { showError } = useNotification();
  const modals = useModalGroup();

  const scheduleModal = useModal();
  const simulateModal = useModal();

  const user = useUserStore((state) => state.user);
  const permissions = user?.permissions || [];
  const userRole = user?.role || "";

  const isAdmin = permissions.includes("ALL");
  const isSupervisor =
    userRole === "Field Supervisor" || userRole === "Supervisor";

  const canCreate =
    isAdmin ||
    permissions.includes("CREATE_EQUIPMENT") ||
    permissions.includes("Edit Asset Records");

  const canUpdate =
    isAdmin ||
    permissions.includes("EDIT_EQUIPMENT") ||
    permissions.includes("Edit Asset Records");

  const canDelete =
    isAdmin ||
    permissions.includes("DELETE_EQUIPMENT") ||
    permissions.includes("Edit Asset Records");

  const canSchedule =
    isAdmin || isSupervisor || permissions.includes("CREATE_EQUIPMENT");

  const canSimulate =
    isAdmin || isSupervisor || permissions.includes("EDIT_EQUIPMENT");

  const [filters, setFilters] = useState({
    status: "",
    type: "",
    search: "",
  });

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const debouncedSearch = useDebounce(filters.search, 400);

  const queryParams = {
    page,
    limit: pageSize,
    ...(filters.status && { status: filters.status }),
    ...(filters.type && { type: filters.type }),
    ...(debouncedSearch && { search: debouncedSearch }),
  };

  const {
    data: equipmentData,
    isLoading,
    isError,
    error,
  } = useGetEquipments(queryParams);

  const { data: typesData } = useGetEquipmentTypes();
  const { data: statusesData } = useGetEquipmentStatuses();

  const equipments = equipmentData?.data?.items || [];

  const pagination = {
    page: equipmentData?.data?.page || 1,
    pageSize: equipmentData?.data?.pageSize || 10,
    total: equipmentData?.data?.totalItem || 0,
    totalPages: equipmentData?.data?.totalPage || 0,
  };

  const types = typesData?.data || [];
  const statuses = statusesData?.data || [];

  useEffect(() => {
    if (isError && error) {
      showError(
        EQUIPMENT_MESSAGES.LIST.LOAD_ERROR.title,
        error?.message || EQUIPMENT_MESSAGES.LIST.LOAD_ERROR.message
      );
    }
  }, [isError, error, showError]);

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

  const handleResetFilters = useCallback(() => {
    setFilters({ status: "", type: "", search: "" });
    setPage(1);
  }, []);

  const handleRefresh = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["equipments"] });
  }, [queryClient]);

  const handlePageChange = useCallback((newPage) => {
    setPage(newPage);
  }, []);

  const handlePageSizeChange = useCallback((newSize) => {
    setPageSize(newSize);
    setPage(1);
  }, []);

  // ===== COLUMNS =====
  const columns = [
    { key: "equipmentId", label: "Equipment ID" },
    { key: "name", label: "Name" },
    { key: "type", label: "Type" },
    { key: "serialNumber", label: "Serial Number" },
    { key: "location", label: "Location" },
    {
      key: "status",
      label: "Status",
      render: (val) => <StatusBadge $status={val}>{val}</StatusBadge>,
    },
    {
      key: "actions",
      label: "Actions",
      render: (_, equipment) => (
        <ActionGroup>
          <TooltipProvider delayDuration={200}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="info"
                  size="icon-sm"
                  onClick={() =>
                    modals.view.open(equipment.equipmentId)
                  }
                >
                  <Eye size={16} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>View</TooltipContent>
            </Tooltip>

            {canSchedule && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="warning"
                    size="icon-sm"
                    onClick={() => scheduleModal.open(equipment)}
                  >
                    <Wrench size={16} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Schedule</TooltipContent>
              </Tooltip>
            )}

            {canSimulate && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="destructive"
                    size="icon-sm"
                    onClick={() => simulateModal.open(equipment)}
                  >
                    <Zap size={16} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Simulate</TooltipContent>
              </Tooltip>
            )}

            {canUpdate && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="success"
                    size="icon-sm"
                    onClick={() => modals.edit.open(equipment)}
                  >
                    <Pencil size={16} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Edit</TooltipContent>
              </Tooltip>
            )}

            {canDelete && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="destructive"
                    size="icon-sm"
                    onClick={() => modals.delete.open(equipment)}
                  >
                    <Trash2 size={16} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Delete</TooltipContent>
              </Tooltip>
            )}
          </TooltipProvider>
        </ActionGroup>
      ),
    },
  ];

  // ===== TOOLBAR =====
  const toolbar = (
    <FilterSection>
      <FilterGroup style={{ flex: 2 }}>
        <FilterLabel>Search</FilterLabel>
        <FilterInput
          value={filters.search}
          onChange={handleSearch}
          placeholder="Search..."
        />
      </FilterGroup>

      <FilterGroup>
        <FilterLabel>Status</FilterLabel>
        <FilterSelect
          value={filters.status}
          onValueChange={handleStatusFilter}
          options={statuses.map((s) => ({ value: s, label: s }))}
        />
      </FilterGroup>

      <FilterGroup>
        <FilterLabel>Type</FilterLabel>
        <FilterSelect
          value={filters.type}
          onValueChange={handleTypeFilter}
          options={types.map((t) => ({ value: t, label: t }))}
        />
      </FilterGroup>

      <FilterGroup style={{ flex: "none" }}>
        <FilterLabel>&nbsp;</FilterLabel>
        <div style={{ display: "flex", gap: 8 }}>
          <Button variant="outline" onClick={handleResetFilters}>
            <X size={16} /> Clear
          </Button>
          <Button variant="info" onClick={handleRefresh}>
            <RefreshCw size={16} />
          </Button>
        </div>
      </FilterGroup>
    </FilterSection>
  );

  return (
    <PageContainer>
      {/* THAY THẾ PAGEHEADER TẠI ĐÂY - GIỮ NGUYÊN LOGIC CANCREATE */}
      <PageHeaderCommon
        title="Equipment"
        highlight="Management"
        subtitle="Track and manage all technical assets and their operational lifecycle"
        actions={
          canCreate && (
            <Button
              variant="primary-blue"
              size="lg"
              onClick={() => modals.create.open()}
            >
              <Plus size={18} />
              Add Equipment
            </Button>
          )
        }
      />

      <CardContainerReponsive
        columns={columns}
        data={equipments}
        header={toolbar}
        keyField="equipmentId"
        loading={isLoading}
        emptyText={EQUIPMENT_MESSAGES.LIST.EMPTY.message}
      />

      {!isLoading && equipments.length > 0 && (
        <Pagination
          currentPage={page}
          totalPages={pagination.totalPages}
          totalItems={pagination.total}
          pageSize={pageSize}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
        />
      )}

      {/* MODALS - GIỮ NGUYÊN 100% */}
      <EquipmentDetailModal
        isOpen={modals.view.isOpen}
        equipmentId={modals.view.data}
        onClose={modals.view.close}
      />

      <EquipmentFormModal
        isOpen={modals.create.isOpen || modals.edit.isOpen}
        mode={modals.edit.isOpen ? "edit" : "create"}
        equipment={modals.edit.data}
        onClose={() => {
          modals.create.close();
          modals.edit.close();
        }}
      />

      <EquipmentDeleteModal
        isOpen={modals.delete.isOpen}
        equipment={modals.delete.data}
        onClose={modals.delete.close}
      />

      <ScheduleMaintenanceModal
        isOpen={scheduleModal.isOpen}
        equipment={scheduleModal.data}
        onClose={scheduleModal.close}
      />

      <SimulateFaultModal
        isOpen={simulateModal.isOpen}
        equipment={simulateModal.data}
        onClose={simulateModal.close}
      />
    </PageContainer>
  );
};

export default EquipmentList;