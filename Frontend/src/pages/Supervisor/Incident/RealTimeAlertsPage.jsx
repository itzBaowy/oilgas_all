/**
 * BRANCH 1: REAL-TIME ALERTS PAGE
 * 
 * Purpose: Display active alerts requiring immediate attention
 * Primary User: Engineer (for Acknowledge action)
 * Secondary Users: Supervisor, Admin (view only)
 * 
 * Status Flow: OPEN -> ACKNOWLEDGED (by Engineer)
 */

import { useState } from "react";
import {
  AlertTriangle,
  Bell,
  Eye,
  RefreshCw,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatCard, StatsGrid } from "@/components/dashboard";
import { useUserStore } from "@/store/UserStore";
import {
  useGetIncidents,
  useAcknowledgeAlert,
} from "@/hooks/SupervisorHooks/useIncident";
import {
  hasPermission,
  INCIDENT_PERMISSIONS,
  INCIDENT_STATUS,
  INCIDENT_SEVERITY,
  INCIDENT_TYPE_LABELS,
  canAcknowledge,
} from "@/messages/incidentConstants";
import {
  formatPressure,
  formatTemperature,
  formatPumpRate,
} from "@/utils/FormatIncidentReading";
import { formatDateTime } from "@/utils/FormatDate";
import { IncidentStatusBadge, IncidentSeverityBadge } from "./IncidentStatusBadge";
import IncidentDetailModal from "./IncidentDetailModal";
import PageHeader from "@/components/common/PageHeader";

// Import Equipment styled components
import {
  PageContainer,
  LoadingContainer,
  LoadingSpinner,
  EmptyState,
} from "@/pages/Equipment/styles/Equipment.styled";

// Import Incident-specific styles
import {
  AlertsGrid,
  AlertCard,
  AlertCardHeader,
  AlertCardTitle,
  AlertCardBody,
  AlertInfo,
  AlertDescription,
  AlertActions,
  InfoRow,
  InfoLabel,
  InfoValue,
} from "./styles/RealTimeAlertsPage.styled";

const RealTimeAlertsPage = () => {
  const user = useUserStore((state) => state.user);
  const userPermissions = user?.permissions || [];
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  // Only fetch OPEN and ACKNOWLEDGED alerts
  const { data, isLoading, isFetching, refetch } = useGetIncidents({
    status: "", // We'll filter client-side for active statuses
    pageSize: 50,
  });

  const acknowledgeMutation = useAcknowledgeAlert();

  // Filter for active alerts only (OPEN or ACKNOWLEDGED)
  const allIncidents = data?.items || [];
  const activeAlerts = allIncidents.filter((inc) =>
    [INCIDENT_STATUS.OPEN, INCIDENT_STATUS.ACKNOWLEDGED].includes(inc.status)
  );

  const canAcknowledgeAlerts = hasPermission(
    userPermissions,
    INCIDENT_PERMISSIONS.ACKNOWLEDGE_ALERT,
  );

  // Stats
  const openCount = activeAlerts.filter((a) => a.status === INCIDENT_STATUS.OPEN).length;
  const acknowledgedCount = activeAlerts.filter((a) => a.status === INCIDENT_STATUS.ACKNOWLEDGED).length;
  const criticalCount = activeAlerts.filter(
    (a) => a.severity === INCIDENT_SEVERITY.CRITICAL || a.severity === INCIDENT_SEVERITY.FATAL
  ).length;

  const handleAcknowledge = async (incidentId) => {
    await acknowledgeMutation.mutateAsync(incidentId);
  };

  const handleViewDetail = (incident) => {
    setSelectedIncident(incident);
    setIsDetailModalOpen(true);
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return "N/A";
    const date = new Date(dateStr);
    const now = new Date();
    const diff = Math.floor((now - date) / 60000); // minutes
    if (diff < 60) return `${diff} min ago`;
    if (diff < 1440) return `${Math.floor(diff / 60)} hours ago`;
    return formatDateTime(dateStr);
  };

  const getReadingValue = (incident) => {
    if (!incident.currentReading) return null;
    
    if (incident.type === "PRESSURE_ANOMALY") {
      return {
        label: "Pressure",
        value: formatPressure(incident.currentReading),
        unit: "psi",
      };
    }
    if (incident.type === "TEMPERATURE_ANOMALY") {
      return {
        label: "Temperature",
        value: formatTemperature(incident.currentReading),
        unit: "°C",
      };
    }
    if (incident.type === "EQUIPMENT_FAILURE") {
      return {
        label: "Pump Rate",
        value: formatPumpRate(incident.currentReading),
        unit: "L/min",
      };
    }
    return null;
  };

  return (
    <PageContainer>
      <PageHeader
        title="Real-Time"
        highlight="Alerts"
        subtitle={`Active incidents requiring immediate attention${canAcknowledgeAlerts ? " • You can acknowledge alerts" : ""}`}
        actions={
          <Button
            variant="outline"
            onClick={() => refetch()}
            disabled={isFetching}
          >
            <RefreshCw size={16} className={isFetching ? "animate-spin" : ""} />
            Refresh
          </Button>
        }
      />

      <StatsGrid columns={3} gap="md" className="mb-6">
        <StatCard
          title="OPEN ALERTS"
          value={openCount}
          icon={<AlertTriangle size={24} />}
          sub="Active incidents requiring attention"
          iconContainerClassName="bg-red-500/10 text-red-500"
          valueClassName="text-red-500"
        />
        <StatCard
          title="ACKNOWLEDGED"
          value={acknowledgedCount}
          icon={<Eye size={24} />}
          sub="Incidents currently being addressed"
          iconContainerClassName="bg-orange-500/10 text-orange-500"
          valueClassName="text-orange-500"
        />
        <StatCard
          title="CRITICAL / FATAL"
          value={criticalCount}
          icon={<Bell size={24} />}
          sub="High severity incidents"
          iconContainerClassName="bg-rose-500/10 text-rose-500"
          valueClassName="text-rose-500"
        />
      </StatsGrid>

      {isLoading ? (
        <LoadingContainer>
          <LoadingSpinner />
        </LoadingContainer>
      ) : activeAlerts.length === 0 ? (
        <EmptyState>
          <Bell size={64} />
          <h3>All Clear!</h3>
          <p>No active alerts at this time. System is operating normally.</p>
        </EmptyState>
      ) : (
        <AlertsGrid>
          {activeAlerts.map((alert) => {
            const reading = getReadingValue(alert);
            return (
              <AlertCard key={alert.id} $severity={alert.severity}>
                <AlertCardHeader $severity={alert.severity}>
                  <AlertCardTitle>
                    <AlertTriangle size={16} />
                    {INCIDENT_TYPE_LABELS[alert.type] || alert.type}
                  </AlertCardTitle>
                  <IncidentSeverityBadge severity={alert.severity} />
                </AlertCardHeader>

                <AlertCardBody>
                  <AlertInfo>
                    <InfoRow>
                      <InfoLabel>Instrument</InfoLabel>
                      <InfoValue>{alert.instrumentName}</InfoValue>
                    </InfoRow>
                    <InfoRow>
                      <InfoLabel>Status</InfoLabel>
                      <div>
                        <IncidentStatusBadge status={alert.status} />
                      </div>
                    </InfoRow>
                    <InfoRow>
                      <InfoLabel>Assigned To</InfoLabel>
                      <InfoValue className="text-blue-400">
                        {alert.acknowledgedByName || "Unassigned"}
                      </InfoValue>
                    </InfoRow>
                    <InfoRow>
                      <InfoLabel>Time</InfoLabel>
                      <div className="flex items-center gap-1">
                        <Clock size={12} />
                        <span>{formatTime(alert.createdAt)}</span>
                      </div>
                    </InfoRow>

                    {reading && (
                      <InfoRow>
                        <InfoLabel>{reading.label}</InfoLabel>
                        <InfoValue className="text-red-400 font-semibold">
                          {reading.value} {reading.unit}
                        </InfoValue>
                      </InfoRow>
                    )}
                  </AlertInfo>

                  <AlertDescription>{alert.description}</AlertDescription>

                  <AlertActions>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleViewDetail(alert)}
                    >
                      <Eye size={14} />
                      Details
                    </Button>

                    {/* ENGINEER ONLY: Acknowledge button for OPEN alerts */}
                    {canAcknowledge(userPermissions, alert.status) && (
                      <Button
                        variant="primary-blue"
                        size="sm"
                        onClick={() => handleAcknowledge(alert.id)}
                        disabled={acknowledgeMutation.isPending}
                      >
                        <Eye size={14} />
                        Acknowledge
                      </Button>
                    )}
                  </AlertActions>
                </AlertCardBody>
              </AlertCard>
            );
          })}
        </AlertsGrid>
      )}

      <IncidentDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedIncident(null);
        }}
        incident={selectedIncident}
      />
    </PageContainer>
  );
};

export default RealTimeAlertsPage;
