import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../../components/common/PageHeader";
import HelloUser from "../../../components/common/HelloUser";
import {
  StatCard,
  StatsGrid,
  ThresholdCard,
  CardContainer,
  ListItem,
  AuditLogCard,
} from "@/components/dashboard";
import MiniWorldMapWidget from "@/components/map/MiniWorldMapWidget";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Users,
  Warehouse,
  AlertTriangle,
  ChevronRight,
  RefreshCw,
  Loader2,
  Zap,
  Building2,
  AlertCircle,
  ChevronLeft,
} from "lucide-react";
import { useAdminDashboard } from "@/hooks/DashBoard/useDashBoard";

const COLORS = {
  emerald: "#10b981",
  rose: "#ef4444",
  amber: "#eab308",
  sky: "#3b82f6",
  violet: "#a855f7",
  cyan: "#06b6d4",
  slate: "#64748b",
  orange: "#f97316",
};

const DashboardAdmin = () => {
  const [timeRange] = useState("24h");
  const [warehouseChartPage, setWarehouseChartPage] = useState(0);
  const navigate = useNavigate();

  const { data, isLoading, isFetching, isError, error, refetch } = useAdminDashboard();

  const currentChartData = useMemo(() => data?.dataMap?.[timeRange] || [], [data?.dataMap, timeRange]);

  const ITEMS_PER_PAGE = 5;
  const paginatedChartData = useMemo(() => {
    const start = warehouseChartPage * ITEMS_PER_PAGE;
    return currentChartData.slice(start, start + ITEMS_PER_PAGE);
  }, [currentChartData, warehouseChartPage]);

  const totalChartPages = useMemo(() => Math.ceil(currentChartData.length / ITEMS_PER_PAGE), [currentChartData.length]);

  if (isLoading && !data) return (
    <div className="h-full flex items-center justify-center bg-background">
      <Loader2 className="animate-spin text-blue-400" size={40} />
    </div>
  );

  if (isError && !data) return (
    <div className="h-full flex flex-col items-center justify-center bg-background gap-4">
      <AlertTriangle className="text-red-500" size={40} />
      <p className="text-muted-foreground">{error?.message || "Failed to load dashboard data"}</p>
      <button onClick={() => refetch()} className="text-sm bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg transition-colors">Retry</button>
    </div>
  );

  if (!data) return (
    <div className="h-full flex items-center justify-center bg-background">
      <Loader2 className="animate-spin text-blue-400" size={40} />
    </div>
  );

  return (
    <div className="px-4 py-6 sm:p-8 space-y-6 sm:space-y-8 bg-background text-foreground min-h-screen font-sans selection:bg-orange-500/30">

      <PageHeader title={<HelloUser />} actions={null} />

      <StatsGrid columns={3} gap="lg" className="mb-6 sm:mb-8 grid-cols-1 sm:grid-cols-3">
        <StatCard
          title="Active Users"
          value={data.activeUsers?.toString() || "0"}
          sub="Users currently active"
          icon={<Users />}
          containerClassName="border-blue-500/20 hover:border-blue-500/40 hover:shadow-[0_12px_32px_rgba(59,130,246,0.14)]"
          iconContainerClassName="bg-blue-500/10 text-blue-400"
          valueClassName="text-blue-500"
          iconProps={{ size: 22, strokeWidth: 2.3 }}
        />
        <StatCard
          title="Critical Alerts"
          value={data.criticalAlerts?.toString() || "0"}
          sub="Requires attention"
          containerClassName="border-red-500/20 hover:border-red-500/40 hover:shadow-[0_12px_32px_rgba(239,68,68,0.14)]"
          icon={<AlertTriangle />}
          iconContainerClassName="bg-red-500/10 text-red-400"
          valueClassName="text-red-400"
          iconProps={{ size: 22, strokeWidth: 2.3 }}
        />
        <StatCard
          title="Total Oil in System"
          value={`${data.totalOilInSystem?.toLocaleString() || "0"} L`}
          sub={`${data.warehousesWithOil || 0} Warehouses`}
          icon={<Warehouse />}
          containerClassName="border-emerald-500/20 hover:border-emerald-500/40 hover:shadow-[0_12px_32px_rgba(16,185,129,0.14)]"
          iconContainerClassName="bg-emerald-500/10 text-emerald-400"
          valueClassName="text-emerald-400"
          iconProps={{ size: 22, strokeWidth: 2.3 }}
        />
      </StatsGrid>

      <CardContainer title="Warehouse Analysis" containerClassName="shadow-2xl">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setWarehouseChartPage((p) => Math.max(0, p - 1))}
              disabled={warehouseChartPage === 0 || isFetching}
              className="p-2 bg-slate-800/80 hover:bg-slate-700 text-slate-300 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <span className="text-sm font-medium text-muted-foreground">
              {totalChartPages === 0 ? 0 : warehouseChartPage + 1} / {totalChartPages || 0}
            </span>
            <button
              onClick={() => setWarehouseChartPage((p) => Math.min(totalChartPages - 1, p + 1))}
              disabled={warehouseChartPage >= totalChartPages - 1 || isFetching}
              className="p-2 bg-slate-800/80 hover:bg-slate-700 text-slate-300 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          {/* Hiện icon loading nhỏ ở góc khi đang fetch ngầm */}
          {isFetching && !isLoading && (
            <div className="flex items-center gap-2 text-orange-500">
              <Loader2 className="animate-spin" size={16} />
              <span className="text-xs font-medium">Updating...</span>
            </div>
          )}
        </div>

        <div className="h-[250px] sm:h-[400px] lg:h-[550px] w-full flex items-center justify-center relative">
          {/* Trường hợp đang tải dữ liệu: Hiện Spinner to giữa khung */}
          {isFetching && paginatedChartData.length === 0 ? (
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="text-orange-500 animate-spin" size={48} />
              <p className="text-slate-400 text-sm animate-pulse">Loading analysis data...</p>
            </div>
          ) : paginatedChartData.length > 0 ? (
            /* Trường hợp có dữ liệu: Hiện biểu đồ */
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={paginatedChartData} margin={{ top: 20, right: 10, left: 0, bottom: 80 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} stroke="#475569" />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "#94a3b8" }}
                  angle={-45}
                  textAnchor="end"
                  height={100}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: "#94a3b8" }} width={40} />
                <Tooltip
                  cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                  contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569", borderRadius: "8px", padding: "12px", zIndex: 100 }}
                  labelStyle={{ color: "#f1f5f9", fontWeight: "bold" }}
                  itemStyle={{ fontSize: '13px' }}
                  formatter={(value) => value.toLocaleString()}
                />
                <Legend
                  verticalAlign="top"
                  align="right"
                  iconType="circle"
                  wrapperStyle={{ paddingBottom: "20px", fontSize: "11px", fontWeight: "bold", color: "#cbd5e1" }}
                />
                <Bar name="Equipment (Units)" dataKey="equipment" fill="#f97316" radius={[6, 6, 0, 0]} barSize={32} />
                <Bar name="Oil (Liters)" dataKey="oil" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            /* Trường hợp không có dữ liệu sau khi tải xong */
            <div className="text-center text-slate-500">
              <Warehouse size={48} className="mx-auto mb-2 opacity-20" />
              <p>No warehouse data found for this period</p>
            </div>
          )}
        </div>
      </CardContainer>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        <CardContainer title="Equipment Status">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <div className="h-[160px] w-[160px] sm:h-[200px] sm:w-[200px] flex-shrink-0">
              {data.assetHealthData?.length > 0 && (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={data.assetHealthData} innerRadius={55} outerRadius={75} paddingAngle={6} dataKey="value" startAngle={90} endAngle={-270}>
                      {data.assetHealthData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
            <div className="flex flex-col gap-3 w-full max-w-[200px]">
              {data.assetHealthData?.map((item) => (
                <div key={item.name} className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-sm text-muted-foreground font-medium">{item.name}</span>
                  </div>
                  <span className="font-bold text-foreground">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </CardContainer>

        <CardContainer
          title="Incident Management"
          action={<button onClick={() => navigate("/admin/realtime-alerts")} className="text-xs text-blue-500 hover:text-blue-400">View All →</button>}
        >
          <div className="space-y-4">
            {data.topIncidents?.length > 0 ? data.topIncidents.map((incident) => (
              <ListItem
                key={incident.id}
                icon={AlertCircle}
                title={incident.title}
                subtitle={incident.incidentId}
                details={[{ label: "Severity", value: incident.severity }]}
                status={{ label: incident.severity, backgroundColor: incident.severity === "CRITICAL" ? COLORS.rose : COLORS.amber, textColor: "#ffffff" }}
                iconColor="bg-red-500/10 text-red-500"
                hoverColor="hover:text-red-500"
                onClick={() => navigate("/admin/realtime-alerts")}
              />
            )) : (
              <div className="text-center py-8 text-muted-foreground"><p className="text-sm">No incidents at the moment</p></div>
            )}
          </div>
        </CardContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        <CardContainer
          title="Instruments Overview"
          action={<button onClick={() => navigate("/admin/instrument-general")} className="text-xs text-blue-500 hover:text-blue-400">View All →</button>}
        >
          <div className="space-y-4">
            {data.recentInstruments?.length > 0 ? data.recentInstruments.slice(0, 3).map((instrument) => (
              <ListItem
                key={instrument.id}
                icon={Zap}
                title={instrument.name}
                subtitle={`${instrument.type} • ${instrument.location}`}
                status={{ label: instrument.status, backgroundColor: instrument.status === "Active" ? COLORS.emerald : instrument.status === "Maintenance" ? COLORS.orange : COLORS.rose, textColor: "#ffffff" }}
                iconColor="bg-amber-500/10 text-amber-500"
                hoverColor="hover:text-amber-500"
                onClick={() => navigate("/admin/instrument-general")}
              />
            )) : (
              <div className="text-center py-8 text-muted-foreground"><p className="text-sm">No instruments available</p></div>
            )}
          </div>
          {data.recentInstruments?.length > 0 && (
            <div className="mt-6 pt-6 border-t border-border flex flex-wrap gap-4 sm:gap-8">
              {[
                { label: "Active", color: COLORS.emerald, status: "Active" },
                { label: "Maintenance", color: COLORS.orange, status: "Maintenance" },
                { label: "Inactive", color: COLORS.rose, status: "Inactive" },
              ].map(({ label, color, status }) => (
                <div key={label} className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
                  <span className="text-sm text-muted-foreground">
                    {label}: <span className="font-bold text-foreground">{data.recentInstruments.filter((i) => i.status === status).length}</span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContainer>

        <CardContainer
          title="Warehouses Overview"
          action={<button onClick={() => navigate("/admin/warehouse-admin")} className="text-xs text-blue-500 hover:text-blue-400">View All →</button>}
        >
          <div className="space-y-4">
            {data.recentWarehouses?.length > 0 ? data.recentWarehouses.slice(0, 3).map((warehouse) => (
              <ListItem
                key={warehouse.id}
                icon={Building2}
                title={warehouse.name}
                subtitle={`${warehouse.warehouseId} • ${warehouse.location}`}
                status={{ label: warehouse.status === "Active" ? "Active" : "Inactive", backgroundColor: warehouse.status === "Active" ? COLORS.emerald : COLORS.rose, textColor: "#ffffff" }}
                iconColor="bg-cyan-500/10 text-cyan-400"
                hoverColor="hover:text-cyan-400"
                onClick={() => navigate("/admin/warehouse-admin")}
              />
            )) : (
              <div className="text-center py-8 text-muted-foreground"><p className="text-sm">No warehouses available</p></div>
            )}
          </div>
          {data.recentWarehouses?.length > 0 && (
            <div className="mt-6 pt-6 border-t border-border flex flex-wrap gap-4 sm:gap-8">
              {[
                { label: "Active", color: COLORS.emerald, status: "Active" },
                { label: "Maintenance", color: COLORS.orange, status: "Maintenance" },
              ].map(({ label, color, status }) => (
                <div key={label} className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
                  <span className="text-sm text-muted-foreground">
                    {label}: <span className="font-bold text-foreground">{data.recentWarehouses.filter((w) => w.status === status).length}</span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 sm:gap-8 min-h-[220px] lg:min-h-[266px]">
        <div className="lg:col-span-3">
          <MiniWorldMapWidget />
        </div>
        <div>
          <ThresholdCard
            pressureThreshold={data.pressureThreshold || 120}
            temperatureThreshold={data.temperatureThreshold || 90}
          />
        </div>
      </div>

      <AuditLogCard logs={data.latestAuditLogs} rolePath="admin" />
    </div>
  );
};

export default DashboardAdmin;