// Trang quản lý người dùng - User Management Page
import React, { useState, useCallback, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Eye, Pencil, Trash2, Plus, RefreshCw, Users, X } from "lucide-react";
import Pagination from "@/components/common/Pagination";
import PageHeader from "@/components/common/PageHeader";
import CardContainerReponsive from "@/components/common/CardContainerReponsive";
import { useGetUsers, useDeleteUser } from "@/hooks/AdminHooks/useUser";
import { useModalGroup } from "@/hooks/useModal";
import { useNotification } from "@/components/common/NotificationStack";
import { USER_MESSAGES } from "@/messages/toastConstants";
import { formatDate } from "@/utils/FormatDate";
import { FilterSelect } from "@/components/common/FilterSelect";
import UserFormModal from "./UserFormModal";
import UserDelete from "./UserDeleteModal";

// UI Components
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AvatarName } from "@/components/Avatar";

// Styled Components (bỏ TableContainer, Table, TableHead, TableRow, TableHeader, TableCell)
import {
  PageContainer,
  FilterSection,
  FilterGroup,
  FilterLabel,
  FilterInput,
  StatusBadge,
  RoleBadge,
  ActionGroup,
  EmptyState,
  UserInfo,
  UserDetails,
  UserName,
  UserEmail,
} from "./styles/UserList.styled";

// Store để check quyền
import { useUserStore } from "@/store/UserStore";

const UserList = () => {
  const queryClient = useQueryClient();
  const { showError } = useNotification();
  const modals = useModalGroup();

  const user = useUserStore((state) => state.user);
  const permissions = user?.permissions || [];

  const canView   = permissions.includes("ALL") || permissions.includes("VIEW_USER");
  const canCreate = permissions.includes("ALL") || permissions.includes("CREATE_USER");
  const canUpdate = permissions.includes("ALL") || permissions.includes("EDIT_USER");
  const canDelete = permissions.includes("ALL") || permissions.includes("DELETE_USER");

  const [filters, setFilters] = useState({ status: "", search: "", searchField: "fullName" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const queryParams = { page, pageSize };
  const filtersObj = {};

  if (filters.search?.trim()) {
    if (filters.search.includes("@")) filtersObj.email = filters.search.trim();
    else filtersObj.fullName = filters.search.trim();
  }
  if (filters.status) filtersObj.status = filters.status;
  if (Object.keys(filtersObj).length > 0) queryParams.filters = JSON.stringify(filtersObj);

  const { data: userData, isLoading, isFetching, isError, error } = useGetUsers(queryParams);
  const deleteMutation = useDeleteUser();

  const handleConfirmDelete = async () => {
    const userToDelete = modals.delete.data;
    if (!userToDelete) return;
    try {
      await deleteMutation.mutateAsync(userToDelete.id);
      modals.delete.close();
    } catch (err) {
      console.error("Delete failed", err);
    }
  };

  const users = userData?.data?.items || [];
  const pagination = {
    page:       userData?.data?.page      || page,
    pageSize:   userData?.data?.pageSize  || pageSize,
    total:      userData?.data?.totalItem || 0,
    totalPages: userData?.data?.totalPage || 0,
  };

  useEffect(() => {
    if (isError && error) {
      showError(USER_MESSAGES.LIST.LOAD_ERROR.title, error?.message || USER_MESSAGES.LIST.LOAD_ERROR.message);
    }
  }, [isError, error, showError]);

  const handleSearch        = useCallback((e) => { setFilters((p) => ({ ...p, search: e.target.value })); setPage(1); }, []);
  const handleStatusFilter  = useCallback((value) => { setFilters((p) => ({ ...p, status: value })); setPage(1); }, []);
  const handleResetFilters  = useCallback(() => { setFilters({ status: "", search: "" }); setPage(1); }, []);
  const handleRefresh       = useCallback(() => { queryClient.invalidateQueries({ queryKey: ["users"] }); }, [queryClient]);
  const handlePageChange    = useCallback((newPage) => setPage(newPage), []);
  const handlePageSizeChange = useCallback((newPageSize) => { setPageSize(newPageSize); setPage(1); }, []);
  const handleDelete        = useCallback(async (userId) => {
    try { await deleteMutation.mutateAsync(userId); modals.delete.close(); }
    catch (err) { console.error("Delete failed:", err); }
  }, [deleteMutation, modals.delete]);

  // ── Column definitions ─────────────────────────────────────────
  const columns = [
    {
      key: "fullName",
      label: "User",
      render: (_, row) => (
        <UserInfo>
          <AvatarName name={row.fullName} avatarCloudId={row.avatarCloudId} size="default" />
          <UserDetails>
            <UserName>{row.fullName}</UserName>
            <UserEmail>{row.email}</UserEmail>
          </UserDetails>
        </UserInfo>
      ),
    },
    {
      key: "phoneNumber",
      label: "Phone Number",
      render: (val) => val || "N/A",
    },
    {
      key: "role",
      label: "Role",
      render: (val) => <RoleBadge>{val?.name || "No Role"}</RoleBadge>,
    },
    {
      key: "status",
      label: "Status",
      render: (val) => <StatusBadge $status={val}>{val}</StatusBadge>,
    },
    {
      key: "createdAt",
      label: "Created At",
      render: (val) => formatDate(val),
    },
    {
      key: "updatedAt",
      label: "Updated At",
      render: (val) => formatDate(val),
    },
    {
      key: "actions",
      label: "Actions",
      render: (_, row) => (
        <ActionGroup>
          <TooltipProvider delayDuration={200}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="info" size="icon-sm" onClick={() => modals.view.open(row)}>
                  <Eye size={16} />
                </Button>
              </TooltipTrigger>
              <TooltipContent>View Details</TooltipContent>
            </Tooltip>

            {canUpdate && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="success" size="icon-sm" onClick={() => modals.edit.open(row)}>
                    <Pencil size={16} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Edit</TooltipContent>
              </Tooltip>
            )}

            {canDelete && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="destructive" size="icon-sm" onClick={() => modals.delete.open(row, () => handleDelete(row.id))}>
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

  // ── Toolbar truyền vào prop header ────────────────────────────
  const toolbar = (
    <FilterSection>
      <FilterGroup style={{ flex: 2 }}>
        <FilterLabel>Search</FilterLabel>
        <FilterInput
          type="text"
          placeholder="Search by name or email..."
          value={filters.search}
          onChange={handleSearch}
        />
      </FilterGroup>

      <FilterGroup>
        <FilterLabel>Status</FilterLabel>
        <FilterSelect
          value={filters.status}
          onValueChange={handleStatusFilter}
          placeholder="All Statuses"
          options={[
            { value: "ACTIVE",   label: "Active" },
            { value: "INACTIVE", label: "Inactive" },
          ]}
        />
      </FilterGroup>

      <FilterGroup style={{ flex: "none" }}>
        <FilterLabel>&nbsp;</FilterLabel>
        <div style={{ display: "flex", gap: "8px" }}>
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

  // ── Access guard ───────────────────────────────────────────────
  if (!canView) {
    return (
      <PageContainer>
        <EmptyState>
          <Users />
          <h3>Access Denied</h3>
          <p>You don't have permission to view user management.</p>
        </EmptyState>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader
        title="User"
        highlight="Management"
        subtitle="Manage system users and their roles"
        actions={
          canCreate && (
            <Button variant="primary-blue" size="lg" onClick={() => modals.create.open()}>
              <Plus size={18} /> Add User
            </Button>
          )
        }
      />

      {/* ── Dùng CardContainerReponsive thay cho toàn bộ table cũ ── */}
      <CardContainerReponsive
        columns={columns}
        data={users}
        header={toolbar}
        keyField="id"
        loading={isLoading}
        emptyText={USER_MESSAGES.LIST.EMPTY.message}
      />

      {!isLoading && users.length > 0 && (
        <Pagination
          currentPage={page}
          totalPages={pagination.totalPages}
          totalItems={pagination.total}
          pageSize={pageSize}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          itemLabel="users"
        />
      )}

      {/* Modals */}
      <UserFormModal isOpen={modals.create.isOpen} onClose={modals.create.close} mode="create" />
      <UserFormModal isOpen={modals.edit.isOpen}   onClose={modals.edit.close}   initialData={modals.edit.data}   mode="edit" />
      <UserFormModal isOpen={modals.view.isOpen}   onClose={modals.view.close}   initialData={modals.view.data}   mode="view" />
      <UserDelete
        isOpen={modals.delete.isOpen}
        onClose={modals.delete.close}
        user={modals.delete.data}
        onConfirm={handleConfirmDelete}
        isPending={deleteMutation?.isPending}
      />
    </PageContainer>
  );
};

export default UserList;