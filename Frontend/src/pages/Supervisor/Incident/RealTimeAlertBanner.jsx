import { useState } from "react";
import { AlertTriangle, X, Eye, Bell, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUserStore } from "@/store/UserStore";
import { useGetActiveAlerts, useAcknowledgeAlert } from "@/hooks/SupervisorHooks/useIncident";
import {
  INCIDENT_SEVERITY,
  canAcknowledge,
} from "@/messages/incidentConstants";
import { useNavigate } from "react-router-dom";

// Import styles from centralized styles folder
import {
  BannerContainer,
  AlertBanner,
  AlertContent,
  AlertIcon,
  AlertInfo,
  AlertTitle,
  AlertCount,
  AlertMessage,
  AlertActions,
  DismissButton,
  AlertsList,
  AlertItem,
  AlertItemInfo,
  AlertItemId,
  AlertItemName,
  AlertItemDesc,
  SeverityBadge,
} from "./styles/RealTimeAlertBanner.styled";

/**
 * BRANCH 1: REAL-TIME ALERTS BANNER
 * 
 * Purpose: Display active alerts as a persistent banner
 * - Shows count of active alerts
 * - Pulses for CRITICAL/FATAL severity
 * - Engineer can Acknowledge directly from here
 * - Click to expand and see all alerts
 */
const RealTimeAlertBanner = ({ sidebarCollapsed = false }) => {
  const navigate = useNavigate();
  const user = useUserStore((state) => state.user);
  const userPermissions = user?.permissions || [];
  const [isExpanded, setIsExpanded] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  const { data: alertsData, isLoading } = useGetActiveAlerts();
  const acknowledgeMutation = useAcknowledgeAlert();

  const activeAlerts = alertsData?.items || [];
  const alertCount = alertsData?.count || 0;
  const hasHighSeverity = alertsData?.hasHighSeverity || false;

  // Don't show if no alerts, loading, or dismissed
  if (isLoading || alertCount === 0 || isDismissed) {
    return null;
  }

  const highestSeverity = activeAlerts[0]?.severity || INCIDENT_SEVERITY.WARNING;

  const handleAcknowledge = async (incidentId, e) => {
    e.stopPropagation();
    await acknowledgeMutation.mutateAsync(incidentId);
  };

  const handleViewAll = () => {
    navigate(`/${user?.role?.toLowerCase()}/realtime-alerts`);
  };

  return (
    <BannerContainer $sidebarCollapsed={sidebarCollapsed}>
      <AlertBanner
        $severity={highestSeverity}
        $pulse={hasHighSeverity}
        onClick={() => setIsExpanded(!isExpanded)}
        style={{ cursor: "pointer" }}
      >
        <AlertContent>
          <AlertIcon>
            <Bell size={20} />
          </AlertIcon>
          <AlertInfo>
            <AlertTitle>
              <AlertTriangle size={16} />
              Active Alerts
              <AlertCount>{alertCount}</AlertCount>
            </AlertTitle>
            <AlertMessage>
              {hasHighSeverity
                ? "⚠️ High severity incidents require immediate attention"
                : "There are active incidents that need attention"}
            </AlertMessage>
          </AlertInfo>
        </AlertContent>

        <AlertActions>
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              handleViewAll();
            }}
            style={{ color: "white", borderColor: "rgba(255,255,255,0.3)" }}
          >
            View All
            <ChevronRight size={14} />
          </Button>
          <DismissButton onClick={(e) => {
            e.stopPropagation();
            setIsDismissed(true);
          }}>
            <X size={16} />
          </DismissButton>
        </AlertActions>
      </AlertBanner>

      <AlertsList $expanded={isExpanded}>
        {activeAlerts.slice(0, 5).map((alert) => (
          <AlertItem key={alert.id}>
            <AlertItemInfo>
              <AlertItemId>{alert.id}</AlertItemId>
              <AlertItemName>{alert.instrumentName}</AlertItemName>
              <AlertItemDesc>{alert.description}</AlertItemDesc>
            </AlertItemInfo>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <SeverityBadge $severity={alert.severity}>
                {alert.severity}
              </SeverityBadge>
              {canAcknowledge(userPermissions, alert.status) && (
                <Button
                  variant="outline-info"
                  size="sm"
                  onClick={(e) => handleAcknowledge(alert.id, e)}
                  disabled={acknowledgeMutation.isPending}
                >
                  <Eye size={14} />
                  Acknowledge
                </Button>
              )}
            </div>
          </AlertItem>
        ))}
        {activeAlerts.length > 5 && (
          <AlertItem style={{ justifyContent: "center", color: "#94a3b8" }}>
            +{activeAlerts.length - 5} more alerts. Click "View All" to see complete list.
          </AlertItem>
        )}
      </AlertsList>
    </BannerContainer>
  );
};

export default RealTimeAlertBanner;
