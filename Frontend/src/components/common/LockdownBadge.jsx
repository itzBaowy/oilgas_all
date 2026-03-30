/**
 * LOCKDOWN BADGE COMPONENT - PRODUCTION
 * 
 * Purpose: Display a visual indicator when an instrument/equipment is locked
 * due to an active incident.
 * 
 * Design: Props-based (receives lockdown status from parent component)
 * The parent component (Equipment list/detail) gets lockdown status from API response.
 * 
 * Usage:
 *   <LockdownBadge 
 *     isLocked={equipment.isLocked}
 *     activeIncident={equipment.activeIncident}
 *     onViewIncident={handleViewIncident}
 *   />
 */

import { useState } from "react";
import styled, { keyframes } from "styled-components";
import { Lock, AlertTriangle, ExternalLink, Info, Unlock } from "lucide-react";
import { INCIDENT_SEVERITY } from "@/messages/incidentConstants";

const pulseAnimation = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
`;

const BadgeContainer = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: ${(props) => {
    if (props.$severity === INCIDENT_SEVERITY.FATAL) return "linear-gradient(135deg, #7f1d1d 0%, #991b1b 100%)";
    if (props.$severity === INCIDENT_SEVERITY.CRITICAL) return "linear-gradient(135deg, #dc2626 0%, #ef4444 100%)";
    return "linear-gradient(135deg, #d97706 0%, #f59e0b 100%)";
  }};
  border-radius: 8px;
  color: white;
  font-size: 13px;
  font-weight: 600;
  animation: ${(props) => (props.$pulse ? pulseAnimation : "none")} 2s ease-in-out infinite;
  cursor: pointer;
  transition: transform 0.2s;

  &:hover {
    transform: scale(1.02);
  }
`;

const LockIcon = styled.div`
  width: 24px;
  height: 24px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
`;

const BadgeText = styled.span``;

const DetailsPopover = styled.div`
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  min-width: 280px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
  z-index: 100;
  overflow: hidden;
`;

const PopoverHeader = styled.div`
  padding: 16px;
  background: #0f172a;
  border-bottom: 1px solid #334155;
  display: flex;
  align-items: center;
  gap: 10px;
`;

const PopoverTitle = styled.span`
  font-size: 14px;
  font-weight: 600;
  color: #f1f5f9;
`;

const PopoverBody = styled.div`
  padding: 16px;
`;

const DetailRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;

  &:not(:last-child) {
    border-bottom: 1px solid #334155;
  }
`;

const DetailLabel = styled.span`
  font-size: 12px;
  color: #94a3b8;
`;

const DetailValue = styled.span`
  font-size: 13px;
  color: #f1f5f9;
  font-weight: 500;
`;

const ViewIncidentLink = styled.a`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px;
  margin-top: 12px;
  background: #334155;
  border-radius: 8px;
  color: #3b82f6;
  font-size: 13px;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
  transition: background 0.2s;

  &:hover {
    background: #475569;
  }
`;

const Wrapper = styled.div`
  position: relative;
  display: inline-block;
`;

const UnlockedBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: rgba(34, 197, 94, 0.1);
  border: 1px solid rgba(34, 197, 94, 0.3);
  border-radius: 6px;
  color: #22c55e;
  font-size: 12px;
  font-weight: 500;
`;

/**
 * LockdownBadge Component (Props-based)
 * 
 * @param {boolean} isLocked - Whether the instrument is locked
 * @param {Object} activeIncident - Active incident details (from API)
 * @param {boolean} showUnlocked - Whether to show a badge when NOT locked (default: false)
 * @param {function} onViewIncident - Callback when "View Incident" is clicked
 */
const LockdownBadge = ({ isLocked, activeIncident, showUnlocked = false, onViewIncident }) => {
  const [showDetails, setShowDetails] = useState(false);

  // If not locked and showUnlocked is false, render nothing
  if (!isLocked && !showUnlocked) {
    return null;
  }

  // If not locked and showUnlocked is true, show unlocked badge
  if (!isLocked && showUnlocked) {
    return (
      <UnlockedBadge>
        <Unlock size={14} />
        No Active Incidents
      </UnlockedBadge>
    );
  }

  // Locked state
  const severity = activeIncident?.severity;
  const isPulsing = severity === INCIDENT_SEVERITY.FATAL || severity === INCIDENT_SEVERITY.CRITICAL;

  const handleViewIncident = () => {
    if (onViewIncident && activeIncident) {
      onViewIncident(activeIncident);
    }
  };

  return (
    <Wrapper
      onMouseEnter={() => setShowDetails(true)}
      onMouseLeave={() => setShowDetails(false)}
    >
      <BadgeContainer $severity={severity} $pulse={isPulsing}>
        <LockIcon>
          <Lock size={14} />
        </LockIcon>
        <BadgeText>LOCKED - Active Incident</BadgeText>
      </BadgeContainer>

      {showDetails && activeIncident && (
        <DetailsPopover>
          <PopoverHeader>
            <AlertTriangle size={18} color="#ef4444" />
            <PopoverTitle>Instrument Locked</PopoverTitle>
          </PopoverHeader>
          <PopoverBody>
            <DetailRow>
              <DetailLabel>Incident ID</DetailLabel>
              <DetailValue style={{ fontFamily: "monospace", color: "#3b82f6" }}>
                {activeIncident.id}
              </DetailValue>
            </DetailRow>
            <DetailRow>
              <DetailLabel>Severity</DetailLabel>
              <DetailValue>{activeIncident.severity}</DetailValue>
            </DetailRow>
            <DetailRow>
              <DetailLabel>Status</DetailLabel>
              <DetailValue>{activeIncident.status}</DetailValue>
            </DetailRow>
            {activeIncident.type && (
              <DetailRow>
                <DetailLabel>Type</DetailLabel>
                <DetailValue>{activeIncident.type?.replace(/_/g, " ")}</DetailValue>
              </DetailRow>
            )}
            {activeIncident.description && (
              <DetailRow>
                <DetailLabel>Description</DetailLabel>
                <DetailValue style={{ maxWidth: "180px", textAlign: "right" }}>
                  {activeIncident.description}
                </DetailValue>
              </DetailRow>
            )}

            <ViewIncidentLink onClick={handleViewIncident}>
              <ExternalLink size={14} />
              View Incident Details
            </ViewIncidentLink>
          </PopoverBody>
        </DetailsPopover>
      )}
    </Wrapper>
  );
};

export default LockdownBadge;

/**
 * Compact version for table rows (Props-based)
 */
export const LockdownBadgeCompact = ({ isLocked, severity }) => {
  if (!isLocked) {
    return null;
  }

  return (
    <BadgeContainer
      $severity={severity}
      $pulse={severity === INCIDENT_SEVERITY.FATAL || severity === INCIDENT_SEVERITY.CRITICAL}
      style={{ padding: "4px 8px", fontSize: "11px" }}
    >
      <Lock size={12} />
      LOCKED
    </BadgeContainer>
  );
};
