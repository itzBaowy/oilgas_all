import React, { useMemo } from 'react';
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import PageHeader from "../../../components/common/PageHeader";
import HelloUser from "../../../components/common/HelloUser";
import { StatCard, StatsGrid, CardContainer } from "@/components/dashboard";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer
} from 'recharts';
import { Gauge, Thermometer, Activity, AlertTriangle, Loader2 } from 'lucide-react';
import { useUserStore } from "@/store/UserStore";
import { useEngineerDashboard } from '@/hooks/DashBoard/useDashBoard';
import { useAcknowledgeAlert } from "@/hooks/SupervisorHooks/useIncident";
import OffshoreTacticalMap from "@/components/map/OffshoreTacticalMap";
import { GetInstrumentsService } from "@/services/Instrument/InstrumentService";
import { getWarehousesService } from "@/services/Admin/WarehouseService";

const DashboardEngineer = () => {
  const navigate = useNavigate();
  const user = useUserStore((state) => state.user);
  const { data, isLoading, isError, error, refetch } = useEngineerDashboard();
  const { mutate: acknowledgeIncident, isPending: isAcknowledging } = useAcknowledgeAlert();

  // Fetch data for Map
  const { data: instrumentsData } = useQuery({
    queryKey: ["instruments-map"],
    queryFn: () => GetInstrumentsService({ limit: 999 }),
    select: (res) => res.data?.data?.items || [],
  });

  const { data: warehousesData } = useQuery({
    queryKey: ["warehouses-map"],
    queryFn: () => getWarehousesService({ pageSize: 999 }),
    select: (res) => res.data?.data?.items || [],
  });

  const mapAssets = useMemo(() => {
    const instruments = instrumentsData || [];
    const warehouses = warehousesData || [];
    return [
      ...instruments
        .filter((i) => i.coordinate?.lat && i.coordinate?.lng)
        .map((i) => ({
          id: i.id,
          name: i.name,
          type: "instrument",
          status: i.status,
          coordinate: i.coordinate,
        })),
      ...warehouses
        .filter((w) => w.coordinate?.lat && w.coordinate?.lng)
        .map((w) => ({
          id: w.id,
          name: w.name,
          type: "warehouse",
          status: w.status,
          coordinate: w.coordinate,
        })),
    ];
  }, [instrumentsData, warehousesData]);

  const equipmentStatus = useMemo(() => {
    return Array.isArray(data?.equipmentStatus) && data.equipmentStatus.length > 0
      ? data.equipmentStatus
      : [
          { name: 'Active', value: 70, color: '#22c55e' },
          { name: 'Maintenance', value: 20, color: '#eab308' },
          { name: 'Offline', value: 10, color: '#ef4444' },
        ];
  }, [data]);

  const pressureStatusClassName = useMemo(() => 
    data?.pressureStatus === 'Warning' ? 'text-yellow-500' : 'text-green-500',
    [data?.pressureStatus]
  );

  const tempStatusClassName = useMemo(() =>
    data?.temperatureStatus === 'Critical' ? 'text-red-500' : 'text-green-500',
    [data?.temperatureStatus]
  );

  const handleAcknowledge = (id, e) => {
    e.stopPropagation();
    acknowledgeIncident(id);
  };

  const handleAlertsClick = () => {
    const role = user?.role?.toLowerCase() || 'engineer';
    navigate(`/${role}/realtime-alerts`);
  };

  // Loading state
  if (isLoading && !data) {
    return (
      <div className="h-full flex items-center justify-center bg-background">
        <Loader2 className="animate-spin text-blue-400" size={40} />
      </div>
    );
  }

  // Error state
  if (isError && !data) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-background gap-4">
        <AlertTriangle className="text-red-500" size={40} />
        <p className="text-muted-foreground">{error?.message || 'Failed to load dashboard data'}</p>
        <button
          onClick={() => refetch()}
          className="text-sm bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  // Fallback if no data
  if (!data) {
    return (
      <div className="h-full flex items-center justify-center bg-background">
        <Loader2 className="animate-spin text-blue-400" size={40} />
      </div>
    );
  }

  return (
    <div className="h-full p-6 space-y-6 bg-background text-foreground overflow-y-auto">

      <div className="flex items-center justify-between">
        <PageHeader
          title={<HelloUser />}
          actions={null}
        />
      </div>

      <StatsGrid columns={3} gap="lg">
        <StatCard
          title="Pressure Threshold"
          value={data.pressureThreshold !== null ? `${data.pressureThreshold} psi` : 'N/A'}
          sub="Current system pressure"
          status={data.pressureStatus === 'Normal' ? null : data.pressureStatus}
          statusClassName={pressureStatusClassName}
          icon={<Gauge />}
          iconProps={{ size: 22, strokeWidth: 2.3 }}
          containerClassName="border-amber-500/20 hover:border-amber-500/40 hover:shadow-[0_12px_32px_rgba(245,158,11,0.14)]"
          iconContainerClassName="bg-amber-500/10 text-amber-500"
          valueClassName="text-amber-500"
        />

        <StatCard
          title="Temperature Threshold"
          value={data.temperatureThreshold !== null ? `${data.temperatureThreshold}°C` : 'N/A'}
          sub="Current system temperature"
          status={data.temperatureStatus === 'Normal' ? null : data.temperatureStatus}
          statusClassName={tempStatusClassName}
          icon={<Thermometer />}
          iconProps={{ size: 22, strokeWidth: 2.3 }}
          containerClassName="border-red-500/20 hover:border-red-500/40 hover:shadow-[0_12px_32px_rgba(239,68,68,0.14)]"
          iconContainerClassName="bg-red-500/10 text-red-500"
          valueClassName="text-red-500"
        />

        <StatCard
          title="Oil Output"
          value={`${data.oilOutputBbl} bbl`}
          sub="Daily production volume"
          trend={data.oilTrendPercent !== null ? `${data.oilTrendPercent > 0 ? '+' : ''}${data.oilTrendPercent}%` : null}
          icon={<Activity />}
          iconProps={{ size: 22, strokeWidth: 2.3 }}
          containerClassName="border-blue-500/20 hover:border-blue-500/40 hover:shadow-[0_12px_32px_rgba(59,130,246,0.14)]"
          iconContainerClassName="bg-blue-500/10 text-blue-500"
          valueClassName="text-blue-500"
        />
      </StatsGrid>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        <div className="lg:col-span-2 bg-card p-4 rounded-2xl border border-border flex flex-col">
           <h3 className="font-semibold text-foreground mb-4">Offshore Operations Map</h3>
           <div className="w-full h-[220px] sm:h-[300px] rounded-xl overflow-hidden border border-border/50 relative">
             <OffshoreTacticalMap assets={mapAssets} />
           </div>
        </div>

        <div className="bg-card p-5 rounded-2xl border border-border flex flex-col items-center">

          <div className="w-full flex justify-between items-center mb-6">

            <h3 className="font-semibold text-foreground">
              Equipment Status
            </h3>
          </div>

          <div className="h-[160px] sm:h-[200px] w-full">

            {equipmentStatus.length > 0 && (
              <ResponsiveContainer width="100%" height="100%">

                <PieChart>

                  <Pie
                    data={equipmentStatus}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >

                    {equipmentStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}

                  </Pie>

                  <Tooltip />

                </PieChart>

              </ResponsiveContainer>
            )}

          </div>

          <div className="grid grid-cols-2 w-full gap-4 mt-4">

            {equipmentStatus.map((item) => (

              <div key={item.name} className="flex items-center space-x-2 text-xs">

                <div
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: item.color }}
                />

                <span className="text-muted-foreground">
                  {item.name}
                </span>

                <span className="text-foreground font-bold">
                  {item.value}%
                </span>

              </div>

            ))}

          </div>

        </div>

      </div>

      {data.activeAlerts && data.activeAlerts.length > 0 && (
        <CardContainer
          title="Active Alerts"
          icon={AlertTriangle}
          containerClassName="border-red-500/30 hover:border-red-500/60 transition-all cursor-pointer shadow-[0_0_15px_rgba(239,68,68,0.1)] hover:shadow-[0_0_20px_rgba(239,68,68,0.2)]"
          headerClassName="mb-4 text-red-500"
        >
          <div className="space-y-3" onClick={handleAlertsClick}>
            {data.activeAlerts.map((alert) => (
              <div 
                key={alert.id}
                className="flex flex-col md:flex-row items-center justify-between gap-4 p-3 rounded-lg bg-card/50 hover:bg-muted/50 border border-border transition-colors"
              >
                <div className="flex items-center space-x-4 w-full md:w-auto">
                  <div className={`p-2 rounded-full shrink-0 ${
                    alert.severity === 'FATAL' || alert.severity === 'CRITICAL' 
                      ? 'bg-red-500/10 text-red-500 animate-pulse' 
                      : 'bg-yellow-500/10 text-yellow-500'
                  }`}>
                    <AlertTriangle size={20} />
                  </div>

                  <div className="min-w-0">
                    <h4 className="text-foreground font-bold text-sm truncate">
                      {alert.title}
                    </h4>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                       <span className={`text-[10px] px-2 py-0.5 rounded-full border border-current font-semibold ${
                          alert.severity === 'FATAL' ? 'text-red-500 bg-red-500/10' :
                          alert.severity === 'CRITICAL' ? 'text-orange-500 bg-orange-500/10' :
                          'text-yellow-500 bg-yellow-500/10'
                       }`}>
                          {alert.severity}
                       </span>
                       <p className="text-xs text-muted-foreground truncate max-w-[300px]">
                          {alert.description}
                       </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                  {alert.status === 'OPEN' ? (
                    <button 
                      onClick={(e) => handleAcknowledge(alert.id, e)}
                      disabled={isAcknowledging}
                      className="px-4 py-1.5 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-bold rounded-md transition-colors whitespace-nowrap"
                    >
                      {isAcknowledging ? '...' : 'ACKNOWLEDGE'}
                    </button>
                  ) : (
                    <div className={`px-3 py-1.5 text-xs font-bold rounded-md border whitespace-nowrap ${
                      alert.status === 'ACKNOWLEDGED' 
                        ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' 
                        : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                    }`}>
                       {alert.status === 'ACKNOWLEDGED' ? 'ASSIGNED' : `STATUS: ${alert.status.replace('_', ' ')}`}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContainer>
      )}

    </div>
  );
};

export default DashboardEngineer;