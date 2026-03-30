import React, { useState, useCallback, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Pencil, Trash2, RefreshCw, Shield, Users, Lock } from "lucide-react";
import Pagination from "@/components/common/Pagination";
import PageHeader from "@/components/common/PageHeader";
import CardContainerReponsive from "@/components/common/CardContainerReponsive";
import { StatCard, StatsGrid } from "@/components/dashboard";
import { useGetRoles } from "@/hooks/AdminHooks/useRole";
import { useModalGroup } from "@/hooks/useModal";
import { useNotification } from "@/components/common/NotificationStack";
import { ROLE_MESSAGES } from "@/messages/toastConstants";
import DataLoadingFailed from "@/pages/Error/DataLoadingFailed";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

// Chỉ giữ styled components không liên quan đến table
import {
  PageContainer,
  FilterSection,
  FilterGroup,
  FilterLabel,
  FilterInput,
  RoleTypeBadge,
  PermissionCount,
  UserCountBadge,
  ActionGroup,
  EmptyState,
} from "./styles/Role.styled";

import RoleFormModal from "./RoleFormModal";
import RoleDeleteModal from "./RoleDeleteModal";
import { useUserStore } from "@/store/UserStore";

const getRoleType = (roleName) => {
  if (roleName === "Admin") return "System";
  if (["Supervisor", "Engineer"].includes(roleName)) return "Protected";
  return "Custom";
};

const RoleList = () => {
  const queryClient = useQueryClient();
  const { showError } = useNotification();
  const modals = useModalGroup();

  const user = useUserStore((state) => state.user);
  const permissions = user?.permissions || [];

  const hasAllPermissions = permissions.includes("ALL");
  const canCreate = hasAllPermissions || permissions.includes("CREATE_ROLE");
  const canUpdate =
    hasAllPermissions ||
    permissions.includes("EDIT_ROLE") ||
    permissions.includes("UPDATE_ROLE");
  const canDelete = hasAllPermissions || permissions.includes("DELETE_ROLE");

  const [filters, setFilters] = useState({ search: "" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const queryParams = {
    page,
    pageSize,
    ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== "")),
  };

  const { data: roleData, isLoading, isFetching, isError, error } = useGetRoles(queryParams);

  const roles      = roleData?.data?.items    || [];
  const totalItems = roleData?.data?.totalItem || 0;
  const totalPages = roleData?.data?.totalPage || 1;
  const currentPage = roleData?.data?.page    || 1;

  const stats = {
    total:     totalItems,
    active:    roles.filter((r) => r._count?.users > 0).length,
    custom:    roles.filter((r) => !["Admin", "Supervisor", "Engineer"].includes(r.name)).length,
    protected: roles.filter((r) => ["Admin", "Supervisor"].includes(r.name)).length,
  };

  useEffect(() => {
    if (isError && error) {
      showError(
        ROLE_MESSAGES.LIST.LOAD_ERROR.title,
        error?.message || ROLE_MESSAGES.LIST.LOAD_ERROR.message
      );
    }
  }, [isError, error, showError]);

  const handleSearch        = useCallback((e) => { setFilters((p) => ({ ...p, search: e.target.value })); setPage(1); }, []);
  const handleResetFilters  = useCallback(() => { setFilters({ search: "" }); setPage(1); }, []);
  const handleRefresh       = useCallback(() => { queryClient.invalidateQueries({ queryKey: ["roles"] }); }, [queryClient]);
  const handlePageChange    = useCallback((newPage) => setPage(newPage), []);
  const handlePageSizeChange = useCallback((newPageSize) => { setPageSize(newPageSize); setPage(1); }, []);

  // ── Column definitions ─────────────────────────────────────────
  const columns = [
    {
      key: "name",
      label: "Role Name",
      render: (val) => <strong>{val}</strong>,
    },
    {
      key: "name",
      label: "Type",
      render: (val) => (
        <RoleTypeBadge $type={getRoleType(val)}>
          {getRoleType(val)}
        </RoleTypeBadge>
      ),
    },
    {
      key: "description",
      label: "Description",
      render: (val) => val || <span style={{ color: "#6b7280" }}>—</span>,
    },
    {
      key: "permissions",
      label: "Permissions",
      render: (val) => (
        <PermissionCount>
          <Shield size={14} />
          {val?.includes("ALL") ? "All Permissions" : `${val?.length || 0} permissions`}
        </PermissionCount>
      ),
    },
    {
      key: "_count",
      label: "Users",
      render: (val) => (
        <UserCountBadge>
          <Users size={14} />
          {val?.users || 0} users
        </UserCountBadge>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (_, row) => (
        <ActionGroup>
          <TooltipProvider>
            {canUpdate && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon-sm" onClick={() => modals.edit.open(row)}>
                    <Pencil size={16} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Edit Role</TooltipContent>
              </Tooltip>
            )}

            {canDelete && getRoleType(row.name) !== "System" && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost-danger"
                    size="icon-sm"
                    onClick={() => modals.delete.open(row)}
                    disabled={row._count?.users > 0}
                  >
                    <Trash2 size={16} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {row._count?.users > 0 ? "Cannot delete role with users" : "Delete Role"}
                </TooltipContent>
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
      <FilterGroup>
        <FilterLabel>Search Roles</FilterLabel>
        <FilterInput
          type="text"
          placeholder="Search by name..."
          value={filters.search}
          onChange={handleSearch}
        />
      </FilterGroup>

      <FilterGroup style={{ minWidth: "auto", flex: "none" }}>
        <FilterLabel>&nbsp;</FilterLabel>
        <Button variant="outline" onClick={handleResetFilters}>
          Reset
        </Button>
      </FilterGroup>

      <FilterGroup style={{ minWidth: "auto", flex: "none" }}>
        <FilterLabel>&nbsp;</FilterLabel>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" onClick={handleRefresh} disabled={isFetching}>
                <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Refresh</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </FilterGroup>
    </FilterSection>
  );

  if (isError) return <DataLoadingFailed />;

  return (
    <PageContainer>
      <PageHeader
        title="Role"
        highlight="Management"
        subtitle="Manage system roles and permissions"
        actions={
          canCreate && (
            <Button variant="primary-blue" onClick={() => modals.create.open()} disabled={isFetching}>
              <Plus size={18} /> Add New Role
            </Button>
          )
        }
      />

      {/* Stats */}
      <StatsGrid columns={4} gap="lg" className="mb-8">
        <StatCard
          title="Total Roles"
          value={stats.total}
          icon={<Shield size={24} />}
          sub="Roles configured in the system"
          containerClassName="border-[#a855f7]/20 hover:border-[#a855f7]/40 hover:shadow-[0_12px_32px_rgba(168,85,247,0.16)]"
          iconContainerClassName="w-12 h-12 rounded-xl bg-[rgba(168,85,247,0.13)] text-[#a855f7]"
          valueClassName="text-[#a855f7]"
          iconProps={{ size: 22, strokeWidth: 2.3 }}
        />
        <StatCard
          title="Active Roles"
          value={stats.active}
          icon={<Users size={24} />}
          sub="Roles currently assigned to users"
          containerClassName="border-[#10b981]/20 hover:border-[#10b981]/40 hover:shadow-[0_12px_32px_rgba(16,185,129,0.16)]"
          iconContainerClassName="w-12 h-12 rounded-xl bg-[rgba(16,185,129,0.13)] text-[#10b981]"
          valueClassName="text-[#10b981]"
          iconProps={{ size: 22, strokeWidth: 2.3 }}
        />
        <StatCard
          title="Custom Roles"
          value={stats.custom}
          icon={<Shield size={24} />}
          sub="Non-system roles created manually"
          containerClassName="border-[#3b82f6]/20 hover:border-[#3b82f6]/40 hover:shadow-[0_12px_32px_rgba(59,130,246,0.16)]"
          iconContainerClassName="w-12 h-12 rounded-xl bg-[rgba(59,130,246,0.13)] text-[#3b82f6]"
          valueClassName="text-[#3b82f6]"
          iconProps={{ size: 22, strokeWidth: 2.3 }}
        />
        <StatCard
          title="Protected Roles"
          value={stats.protected}
          icon={<Lock size={24} />}
          sub="Restricted roles with guarded edits"
          containerClassName="border-[#f59e0b]/20 hover:border-[#f59e0b]/40 hover:shadow-[0_12px_32px_rgba(245,158,11,0.16)]"
          iconContainerClassName="w-12 h-12 rounded-xl bg-[rgba(245,158,11,0.13)] text-[#f59e0b]"
          valueClassName="text-[#f59e0b]"
          iconProps={{ size: 22, strokeWidth: 2.3 }}
        />
      </StatsGrid>

      {/* ── CardContainerReponsive thay toàn bộ table cũ ── */}
      <CardContainerReponsive
        columns={columns}
        data={roles}
        header={toolbar}
        keyField="id"
        loading={isLoading}
        emptyText="There are no roles in the system."
      />

      {!isLoading && roles.length > 0 && (
        <div style={{ padding: "16px" }}>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            itemLabel="roles"
          />
        </div>
      )}

      {/* Modals */}
      <RoleFormModal
        isOpen={modals.create.isOpen || modals.edit.isOpen}
        onClose={() => { modals.create.close(); modals.edit.close(); }}
        role={modals.edit.data}
        mode={modals.edit.isOpen ? "edit" : "create"}
      />
      <RoleDeleteModal
        isOpen={modals.delete.isOpen}
        onClose={modals.delete.close}
        role={modals.delete.data}
      />
    </PageContainer>
  );
};

export default RoleList;