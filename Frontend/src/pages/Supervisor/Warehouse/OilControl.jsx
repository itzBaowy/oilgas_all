import React, { useState, useCallback } from "react";
import {
  Droplet,
  RefreshCw,
  X,
  Droplets,
  Gauge,
  Warehouse,
  Activity,
  Truck,
} from "lucide-react";
import InventoryNavbar from "./InventoryNavbar";
import Pagination from "@/components/common/Pagination";
import CardContainerReponsive from "@/components/common/CardContainerReponsive";
import { formatDateTime } from "@/utils/FormatDate";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/common/PageHeader";
import { StatCard, StatsGrid } from "@/components/dashboard";
import TransactionDetailModal from "./TransactionDetailModal";
import { FilterSelect } from "@/components/common/FilterSelect";
import * as S from "./styles/OilTransaction.styled";
import {
  useGetOilTransactions,
  useGetOilSummary,
  OIL_TRANSACTION_KEYS,
} from "@/hooks/SupervisorHooks/useOilTransaction";
import { useQueryClient } from "@tanstack/react-query";

const TX_TYPE_CONFIG = {
  EXTRACTION:              { label: "Extraction", color: "#10b981", icon: Droplets },
  INSTRUMENT_TO_WAREHOUSE: { label: "Receive",    color: "#f59e0b", icon: Warehouse },
  WAREHOUSE_TO_WAREHOUSE:  { label: "Transfer",   color: "#3b82f6", icon: Truck },
};

const OilControl = () => {
  const queryClient = useQueryClient();
  const [selectedTx, setSelectedTx] = useState(null);

  const [filters, setFilters] = useState({ transactionType: "", status: "" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const queryParams = {
    page,
    pageSize,
    ...(filters.transactionType && { transaction_type: filters.transactionType }),
    ...(filters.status          && { status: filters.status }),
  };

  const { data: transactionsRes, isLoading: txLoading } = useGetOilTransactions(queryParams);
  const { data: summaryRes, isLoading: summaryLoading }  = useGetOilSummary();

  const transactions = transactionsRes?.data?.items || [];
  const pagination   = transactionsRes?.data || {};
  const summary      = summaryRes?.data || {};

  const handleFilterChange   = useCallback((field, value) => { setFilters((p) => ({ ...p, [field]: value })); setPage(1); }, []);
  const handleResetFilters   = useCallback(() => { setFilters({ transactionType: "", status: "" }); setPage(1); }, []);
  const handleRefresh        = useCallback(() => { queryClient.invalidateQueries({ queryKey: OIL_TRANSACTION_KEYS.all }); }, [queryClient]);
  const handlePageChange     = useCallback((newPage) => setPage(newPage), []);
  const handlePageSizeChange = useCallback((newPageSize) => { setPageSize(newPageSize); setPage(1); }, []);

  const hasActiveFilters = filters.transactionType || filters.status;

  // ── Columns ────────────────────────────────────────────────────
  const columns = [
    {
      key: "transactionId",
      label: "ID",
      render: (val) => <S.CodeBadge>{val}</S.CodeBadge>,
    },
    {
      key: "transactionType",
      label: "Type",
      render: (val) => {
        const config = TX_TYPE_CONFIG[val] || { label: val, color: "#6b7280", icon: Droplet };
        const TypeIcon = config.icon;
        return (
          <S.TransactionTypeBadge $type={val}>
            <TypeIcon />
            {config.label}
          </S.TransactionTypeBadge>
        );
      },
    },
    {
      key: "fromName",
      label: "From",
      render: (val) => <S.EntityName>{val || "—"}</S.EntityName>,
    },
    {
      key: "toName",
      label: "To",
      render: (val) => <S.EntityName>{val || "—"}</S.EntityName>,
    },
    {
      key: "quantity",
      label: "Quantity",
      render: (val) => (
        <S.QuantityBadge>
          {(val || 0).toLocaleString()} <small>L</small>
        </S.QuantityBadge>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (val) => <S.StatusBadge $status={val}>{val}</S.StatusBadge>,
    },
    {
      key: "createdAt",
      label: "Date",
      render: (val) => (
        <span style={{ color: "var(--muted-foreground)", fontSize: 12 }}>
          {formatDateTime(val)}
        </span>
      ),
    },
  ];

  // ── Toolbar ────────────────────────────────────────────────────
  const toolbar = (
    <S.FilterBar>
      <S.FilterGroup>
        <S.FilterLabel>Transaction Type</S.FilterLabel>
        <FilterSelect
          value={filters.transactionType}
          onValueChange={(value) => handleFilterChange("transactionType", value)}
          placeholder="All Types"
          options={[
            { value: "EXTRACTION",              label: "Extraction" },
            { value: "INSTRUMENT_TO_WAREHOUSE", label: "Receive" },
            { value: "WAREHOUSE_TO_WAREHOUSE",  label: "Transfer" },
          ]}
        />
      </S.FilterGroup>

      <S.FilterGroup>
        <S.FilterLabel>Status</S.FilterLabel>
        <FilterSelect
          value={filters.status}
          onValueChange={(value) => handleFilterChange("status", value)}
          placeholder="All Status"
          options={[
            { value: "COMPLETED", label: "Completed" },
            { value: "PENDING",   label: "Pending" },
            { value: "FAILED",    label: "Failed" },
          ]}
        />
      </S.FilterGroup>

      <S.FilterActions>
        {hasActiveFilters && (
          <Button variant="outline" size="sm" onClick={handleResetFilters}>
            <X size={14} /> Clear
          </Button>
        )}
        <Button variant="info" size="sm" onClick={handleRefresh}>
          <RefreshCw size={14} /> Refresh
        </Button>
      </S.FilterActions>
    </S.FilterBar>
  );

  return (
    <S.PageContainer>
      <PageHeader
        title="Oil"
        highlight="Transaction"
        subtitle="Monitor and track all oil movements across the system"
        actions={<InventoryNavbar />}
      />

      {/* Summary Cards */}
      {!summaryLoading && summary && (
        <StatsGrid columns={3} gap="lg" className="mb-5">
          <StatCard
            title="Oil in Instruments"
            value={(summary.totalOilInInstruments || 0).toLocaleString()}
            sub="Liters in instrument tanks"
            icon={<Gauge className="w-5 h-5" />}
            containerClassName="border-amber-500/20 hover:border-amber-500/40 hover:shadow-[0_12px_32px_rgba(245,158,11,0.14)]"
            iconContainerClassName="bg-amber-500/15 text-amber-500"
            valueClassName="text-amber-500"
            iconProps={{ size: 22, strokeWidth: 2.3 }}
          />
          <StatCard
            title="Oil in Warehouses"
            value={(summary.totalOilInWarehouses || 0).toLocaleString()}
            sub="Liters stored in warehouses"
            icon={<Warehouse className="w-5 h-5" />}
            containerClassName="border-blue-500/20 hover:border-blue-500/40 hover:shadow-[0_12px_32px_rgba(59,130,246,0.14)]"
            iconContainerClassName="bg-blue-500/15 text-blue-500"
            valueClassName="text-blue-500"
            iconProps={{ size: 22, strokeWidth: 2.3 }}
          />
          <StatCard
            title="Total Transactions"
            value={(summary.transactionCount || 0).toLocaleString()}
            sub="All-time transaction records"
            icon={<Activity className="w-5 h-5" />}
            containerClassName="border-fuchsia-500/20 hover:border-fuchsia-500/40 hover:shadow-[0_12px_32px_rgba(217,70,239,0.14)]"
            iconContainerClassName="bg-fuchsia-500/15 text-fuchsia-500"
            valueClassName="text-fuchsia-500"
            iconProps={{ size: 22, strokeWidth: 2.3 }}
          />
        </StatsGrid>
      )}

      {/* ── CardContainerReponsive thay S.TableCard + S.Table cũ ── */}
      <CardContainerReponsive
        columns={columns}
        data={transactions}
        header={toolbar}
        keyField="id"
        loading={txLoading}
        emptyText={
          hasActiveFilters
            ? "No transactions match your current filters. Try adjusting them."
            : "No oil transactions have been recorded yet."
        }
        // Row clickable → truyền onRowClick nếu CardContainerReponsive hỗ trợ,
        // nếu không thì wrap render của từng row qua cột ID
        onRowClick={(row) => setSelectedTx(row)}
      />

      {!txLoading && transactions.length > 0 && (
        <div style={{ padding: "12px 16px" }}>
          <Pagination
            currentPage={pagination.page || page}
            totalPages={pagination.totalPage || 1}
            totalItems={pagination.totalItem || transactions.length}
            pageSize={pageSize}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            itemLabel="transactions"
          />
        </div>
      )}

      {selectedTx && (
        <TransactionDetailModal
          transaction={selectedTx}
          onClose={() => setSelectedTx(null)}
        />
      )}
    </S.PageContainer>
  );
};

export default OilControl;