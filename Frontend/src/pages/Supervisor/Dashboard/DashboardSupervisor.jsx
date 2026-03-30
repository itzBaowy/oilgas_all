import React from 'react';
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
} from 'recharts';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Users,
  AlertCircle,
  ChevronRight,
  Droplets,
  Package,
  Truck,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUserStore } from '@/store/UserStore';
import { useSupervisorDashboard } from '@/hooks/DashBoard/useDashBoard';
import MiniWorldMapWidget from '@/components/map/MiniWorldMapWidget';
import HelloUser from '@/components/common/HelloUser';
import { ThresholdCard, CardContainer, ListItem, AuditLogCard, StatCard, StatsGrid } from '@/components/dashboard';

const COLORS = {
  emerald: '#10b981',
  rose: '#ef4444',
  amber: '#eab308',
  sky: '#3b82f6',
  violet: '#a855f7',
  cyan: '#06b6d4',
  slate: '#64748b',
  orange: '#f97316',
};

const DashboardSupervisor = () => {
  const navigate = useNavigate();
  const user = useUserStore((state) => state.user);
  const rolePath = user?.role?.toLowerCase() || 'supervisor';

  const { data, isLoading, isError, error, refetch } = useSupervisorDashboard();

  if (isLoading && !data) {
    return (
      <div className="h-full flex items-center justify-center bg-background">
        <Loader2 className="animate-spin text-blue-400" size={40} />
      </div>
    );
  }

  if (isError && !data) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-background gap-4">
        <AlertTriangle className="text-red-500" size={40} />
        <p className="text-muted-foreground">
          {error?.message || 'Failed to load dashboard data'}
        </p>
        <button
          onClick={() => refetch()}
          className="text-sm bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="h-full flex items-center justify-center bg-background">
        <Loader2 className="animate-spin text-blue-400" size={40} />
      </div>
    );
  }

  const hasActiveIncidents = data.recentIncidents && data.recentIncidents.length > 0;

  const totalEngineers = data.totalEngineers ?? 0;
  const busyEngineers = (data.engineersOnRig ?? 0) + (data.engineersOnIncident ?? 0);
  const freeEngineers = Math.max(0, totalEngineers - busyEngineers);

  return (
    <div className="p-8 space-y-8 bg-background text-foreground min-h-screen font-sans selection:bg-orange-500/30">
      <div className="flex items-center justify-between">
        <div>
          <HelloUser />
        </div>
      </div>

      {/* Top Stats - 3 columns */}
      <StatsGrid columns={3} gap="lg" className="mb-8">
        <StatCard
          title="Total Oil in System"
          value={(data.totalOilInSystem || 0).toLocaleString() + " L"}
          sub={`${data.warehousesWithOil || 0} warehouses`}
          icon={<Droplets />}
          iconContainerClassName="bg-cyan-500/10 text-cyan-500"
          valueClassName="text-cyan-500"
        />
        <StatCard
          title="Active Engineers"
          value={totalEngineers.toString()}
          sub={
            <span className="flex items-center gap-2 not-italic">
              <span className="text-amber-500">Busy: {busyEngineers}</span>
              <span className="text-muted-foreground">|</span>
              <span className="text-emerald-500">Free: {freeEngineers}</span>
            </span>
          }
          icon={<Users />}
          iconContainerClassName="bg-amber-500/10 text-amber-500"
        />
        <ThresholdCard
          pressureThreshold={data.pressureThreshold || 120}
          temperatureThreshold={data.temperatureThreshold || 90}
        />
      </StatsGrid>

      {/* Incident Management */}
      <CardContainer
        title="Incident Management"
        action={
          <button
            onClick={() => navigate(`/${rolePath}/realtime-alerts`)}
            className="text-xs text-blue-500 hover:text-blue-400"
          >
            View All →
          </button>
        }
      >
        <div className="space-y-4">
          {hasActiveIncidents ? (
            data.recentIncidents.map((incident) => (
              <ListItem
                key={incident.id}
                icon={AlertCircle}
                title={incident.title || incident.incidentId}
                subtitle={incident.instrumentName}
                details={[{ label: 'Severity', value: incident.severity }]}
                status={{
                  label: incident.severity,
                  backgroundColor:
                    incident.severity === 'CRITICAL'
                      ? COLORS.rose
                      : incident.severity === 'WARNING'
                      ? COLORS.amber
                      : COLORS.orange,
                  textColor: '#ffffff',
                }}
                iconColor="bg-red-500/10 text-red-500"
                hoverColor="hover:text-red-500"
                onClick={() => navigate(`/${rolePath}/realtime-alerts`)}
              />
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <CheckCircle2 className="mx-auto mb-3 text-emerald-500" size={32} />
              <p className="text-sm font-medium">No active incidents</p>
              <p className="text-xs mt-1">All systems running smoothly</p>
            </div>
          )}
        </div>
      </CardContainer>

      {/* Inventory & Transactions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Inventory Control */}
        <CardContainer title="Inventory Control" containerClassName="shadow-2xl">
          <div className="space-y-4">
            {data.inventoryControlData && data.inventoryControlData.length > 0 ? (
              data.inventoryControlData.map((item) => (
                <ListItem
                  key={item.id}
                  icon={Package}
                  title={item.name}
                  subtitle={item.description}
                  details={[{ label: 'Quantity', value: item.quantity }]}
                  status={{
                    label: item.status,
                    backgroundColor: COLORS.sky,
                    textColor: '#ffffff',
                  }}
                  iconColor="bg-blue-500/10 text-blue-500"
                  hoverColor="hover:text-blue-500"
                  onClick={() => navigate(`/${rolePath}/inventory-control`)}
                />
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Package className="mx-auto mb-3 text-blue-500" size={32} />
                <p className="text-sm font-medium">No inventory items</p>
              </div>
            )}
          </div>
        </CardContainer>

        {/* Oil Transactions */}
        <CardContainer title="Oil Transactions" containerClassName="shadow-2xl">
          <div className="space-y-4">
            {data.oilTransactionData && data.oilTransactionData.length > 0 ? (
              data.oilTransactionData.map((transaction) => (
                <ListItem
                  key={transaction.id}
                  icon={Truck}
                  title={transaction.title}
                  subtitle={transaction.date}
                  details={[{ label: 'Volume', value: `${transaction.volume} L` }]}
                  status={{
                    label: transaction.type,
                    backgroundColor: transaction.type === 'EXTRACTION' ? COLORS.emerald : COLORS.rose,
                    textColor: '#ffffff',
                  }}
                  iconColor="bg-green-500/10 text-green-500"
                  hoverColor="hover:text-green-500"
                  onClick={() => navigate(`/${rolePath}/oil-transaction`)}
                />
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Truck className="mx-auto mb-3 text-green-500" size={32} />
                <p className="text-sm font-medium">No transactions</p>
              </div>
            )}
          </div>
        </CardContainer>
      </div>

      {/* Status Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Equipment Status */}
        <CardContainer title="Equipment Status">
          <div className="flex flex-col lg:flex-row items-center justify-center gap-4">
            <div className="h-[140px] w-[140px] sm:h-[200px] sm:w-[200px] flex-shrink-0">
              {data.equipmentStatusBreakdown && data.equipmentStatusBreakdown.length > 0 && (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.equipmentStatusBreakdown}
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={6}
                      dataKey="value"
                      startAngle={90}
                      endAngle={-270}
                    >
                      {data.equipmentStatusBreakdown.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="flex flex-col gap-3 w-full max-w-[200px]">
              {data.equipmentStatusBreakdown?.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm text-muted-foreground font-medium">
                      {item.name}
                    </span>
                  </div>
                  <span className="font-bold text-foreground">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </CardContainer>

        {/* Instrument Status */}
        <CardContainer title="Instrument Status">
          <div className="flex flex-col lg:flex-row items-center justify-center gap-4">
            <div className="h-[140px] w-[140px] sm:h-[200px] sm:w-[200px] flex-shrink-0">
              {data.instrumentStatusBreakdown && data.instrumentStatusBreakdown.length > 0 && (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.instrumentStatusBreakdown}
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={6}
                      dataKey="value"
                      startAngle={90}
                      endAngle={-270}
                    >
                      {data.instrumentStatusBreakdown.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            <div className="flex flex-col gap-3 w-full max-w-[200px]">
              {data.instrumentStatusBreakdown?.map((item) => (
                <div
                  key={item.name}
                  className="flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-sm text-muted-foreground font-medium">
                      {item.name}
                    </span>
                  </div>
                  <span className="font-bold text-foreground">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </CardContainer>
      </div>

      {/* World Map */}
      <div className="w-full">
        <MiniWorldMapWidget />
      </div>

      {/* Audit Logs */}
      <div className="grid grid-cols-1">
        <AuditLogCard logs={data.latestAuditLogs} rolePath={rolePath} />
      </div>
    </div>
  );
};

export default DashboardSupervisor;