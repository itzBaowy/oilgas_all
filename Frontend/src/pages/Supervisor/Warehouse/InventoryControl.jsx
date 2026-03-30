import React, { useState, useCallback, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Package, RefreshCw, X } from "lucide-react";
import Pagination from "@/components/common/Pagination";
import CardContainerReponsive from "@/components/common/CardContainerReponsive";
import { useGetInventory } from "@/hooks/SupervisorHooks/useWarehouseInventory";
import { useGetWarehouses } from "@/hooks/AdminHooks/useWarehouse";
import { useNotification } from "@/components/common/NotificationStack";
import { WAREHOUSE_MESSAGES } from "@/messages/toastConstants";
import { formatDateTime } from "@/utils/FormatDate";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/common/PageHeader";
import InventoryNavbar from "./InventoryNavbar";
import { FilterSelect } from "@/components/common/FilterSelect";
import * as S from "./styles/InventoryControl.styled";

const InventoryControl = () => {
  const queryClient = useQueryClient();
  const { showError, showInfo } = useNotification();

  const [filters, setFilters] = useState({
    warehouse_id: "",
    item_type: "",
    quantity_min: "",
    quantity_max: "",
    stock_status: "",
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const queryParams = {
    page,
    pageSize,
    ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== "")),
  };

  const { data: inventoryData, isLoading, isFetching, isError, error } = useGetInventory(queryParams);
  const { data: warehousesData } = useGetWarehouses({});

  const inventory  = inventoryData?.data?.items || [];
  const pagination = {
    page:       inventoryData?.data?.currentPage,
    total:      inventoryData?.data?.totalItem,
    totalPages: inventoryData?.data?.totalPage,
  };
  const warehouses = warehousesData?.data?.items || warehousesData?.data || [];

  useEffect(() => {
    if (isError && error) {
      showError(
        WAREHOUSE_MESSAGES.LIST.LOAD_ERROR.title,
        error?.message || WAREHOUSE_MESSAGES.LIST.LOAD_ERROR.message
      );
    }
  }, [isError, error, showError]);

  const handleItemTypeFilter    = useCallback((e) => { setFilters((p) => ({ ...p, item_type: e.target.value })); setPage(1); }, []);
  const handleWarehouseFilter   = useCallback((value) => { setFilters((p) => ({ ...p, warehouse_id: value })); setPage(1); }, []);
  const handleStockStatusFilter = useCallback((value) => { setFilters((p) => ({ ...p, stock_status: value })); setPage(1); }, []);
  const handleQuantityMinChange = useCallback((e) => { setFilters((p) => ({ ...p, quantity_min: e.target.value })); setPage(1); }, []);
  const handleQuantityMaxChange = useCallback((e) => { setFilters((p) => ({ ...p, quantity_max: e.target.value })); setPage(1); }, []);

  const handleResetFilters = useCallback(() => {
    setFilters({ warehouse_id: "", item_type: "", quantity_min: "", quantity_max: "", stock_status: "" });
    setPage(1);
    showInfo(WAREHOUSE_MESSAGES.FILTER.CLEARED.title, WAREHOUSE_MESSAGES.FILTER.CLEARED.message);
  }, [showInfo]);

  const handleRefresh        = useCallback(() => { queryClient.invalidateQueries({ queryKey: ["inventory"] }); }, [queryClient]);
  const handlePageChange     = useCallback((newPage) => setPage(newPage), []);
  const handlePageSizeChange = useCallback((newPageSize) => { setPageSize(newPageSize); setPage(1); }, []);

  // ── Columns ────────────────────────────────────────────────────
  const columns = [
    {
      key: "inventory_custom_id",
      label: "Inventory ID",
      render: (val) => <S.CodeBadge>{val}</S.CodeBadge>,
    },
    {
      key: "equipment_custom_id",
      label: "Equipment ID",
      render: (val) => <S.EquipmentCode>{val}</S.EquipmentCode>,
    },
    {
      key: "item_name",
      label: "Item Name",
    },
    {
      key: "category",
      label: "Category",
    },
    {
      key: "warehouse_name",
      label: "Warehouse",
      render: (val) => (
        <span style={{ color: "#3b82f6", cursor: "pointer" }}>{val}</span>
      ),
    },
    {
      key: "quantity_available",
      label: "Quantity",
      render: (val) => (
        <S.QuantityBadge>{val?.toLocaleString() || 0}</S.QuantityBadge>
      ),
    },
    {
      key: "stock_status",
      label: "Status",
      render: (val) => (
        <S.StatusBadge $status={val}>{val?.replace("_", " ")}</S.StatusBadge>
      ),
    },
    {
      key: "last_updated",
      label: "Last Updated",
      render: (val) => formatDateTime(val),
    },
  ];

  // ── Toolbar ────────────────────────────────────────────────────
  const toolbar = (
    <S.FilterSection>
      <S.FilterGroup>
        <S.FilterLabel>Item Type</S.FilterLabel>
        <S.FilterInput
          type="text"
          placeholder="Enter item type (Pump, Valve, etc.)"
          value={filters.item_type}
          onChange={handleItemTypeFilter}
        />
      </S.FilterGroup>

      <S.FilterGroup>
        <S.FilterLabel>Warehouse</S.FilterLabel>
        <FilterSelect
          value={filters.warehouse_id}
          onValueChange={handleWarehouseFilter}
          placeholder="All Warehouses"
          options={warehouses.map((wh) => ({ value: wh.id, label: wh.name }))}
        />
      </S.FilterGroup>

      <S.FilterGroup>
        <S.FilterLabel>Stock Status</S.FilterLabel>
        <FilterSelect
          value={filters.stock_status}
          onValueChange={handleStockStatusFilter}
          placeholder="All Status"
          options={[
            { value: "IN_STOCK",     label: "In Stock" },
            { value: "LOW",          label: "Low Stock" },
            { value: "OUT_OF_STOCK", label: "Out of Stock" },
          ]}
        />
      </S.FilterGroup>

      <S.FilterGroup>
        <S.FilterLabel>Quantity Min</S.FilterLabel>
        <S.FilterInput
          type="number"
          placeholder="Min qty"
          value={filters.quantity_min}
          onChange={handleQuantityMinChange}
        />
      </S.FilterGroup>

      <S.FilterGroup>
        <S.FilterLabel>Quantity Max</S.FilterLabel>
        <S.FilterInput
          type="number"
          placeholder="Max qty"
          value={filters.quantity_max}
          onChange={handleQuantityMaxChange}
        />
      </S.FilterGroup>

      <S.FilterGroup style={{ flex: "none" }}>
        <S.FilterLabel>&nbsp;</S.FilterLabel>
        <div style={{ display: "flex", gap: "8px" }}>
          <Button variant="outline" onClick={handleResetFilters}>
            <X size={16} /> Clear
          </Button>
          <Button variant="info" onClick={handleRefresh} disabled={isFetching}>
            <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
            {isFetching ? "Loading..." : "Refresh"}
          </Button>
        </div>
      </S.FilterGroup>
    </S.FilterSection>
  );

  return (
    <S.PageContainer>
      <PageHeader
        title="Inventory"
        highlight="Control"
        subtitle="Real-time stock monitoring and adjustments"
        actions={<InventoryNavbar />}
      />

      {/* ── CardContainerReponsive thay toàn bộ TableContainer cũ ── */}
      <CardContainerReponsive
        columns={columns}
        data={inventory}
        header={toolbar}
        keyField="id"
        loading={isLoading}
        emptyText={WAREHOUSE_MESSAGES.LIST.EMPTY.message}
      />

      {!isLoading && inventory.length > 0 && (
        <Pagination
          currentPage={page}
          totalPages={pagination.totalPages}
          totalItems={pagination.total}
          pageSize={pageSize}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          itemLabel="inventory items"
        />
      )}
    </S.PageContainer>
  );
};

export default InventoryControl;