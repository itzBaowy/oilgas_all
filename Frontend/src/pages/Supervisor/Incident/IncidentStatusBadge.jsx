import {
  INCIDENT_STATUS,
  INCIDENT_SEVERITY,
  STATUS_COLORS,
  SEVERITY_COLORS,
} from "@/messages/incidentConstants";

// Import styles from centralized styles folder
import {
  StatusBadge,
  SeverityBadge,
  SeverityDot,
} from "./styles/Badge.styled";

export const IncidentStatusBadge = ({ status }) => {
  const colors = STATUS_COLORS[status] || {
    bg: "#334155",
    color: "#f1f5f9",
    border: "#475569",
  };

  const getStatusLabel = (status) => {
    const labels = {
      [INCIDENT_STATUS.OPEN]: "Open",
      [INCIDENT_STATUS.ACKNOWLEDGED]: "Acknowledged",
      [INCIDENT_STATUS.PENDING_VERIFICATION]: "Pending Verification",
      [INCIDENT_STATUS.IN_PROGRESS]: "Pending Verification",
      [INCIDENT_STATUS.RESOLVED]: "Resolved",
    };
    return labels[status] || status;
  };

  return (
    <StatusBadge $bg={colors.bg} $color={colors.color} $border={colors.border}>
      {getStatusLabel(status)}
    </StatusBadge>
  );
};

export const IncidentSeverityBadge = ({ severity }) => {
  const colors = SEVERITY_COLORS[severity] || {
    bg: "#334155",
    color: "#f1f5f9",
  };

  const shouldPulse = severity === INCIDENT_SEVERITY.FATAL || severity === INCIDENT_SEVERITY.CRITICAL;

  return (
    <SeverityBadge $bg={colors.bg} $color={colors.color}>
      <SeverityDot $pulse={shouldPulse} />
      {severity}
    </SeverityBadge>
  );
};
