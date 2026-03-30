/**
 * REAL-TIME ALERTS PAGE - STYLED COMPONENTS
 * 
 * Page-specific styles for RealTimeAlertsPage.jsx
 * Common styles imported from shared.styles.js
 */

import styled from "styled-components";
import { INCIDENT_SEVERITY } from "@/messages/incidentConstants";

// ============================================
// ALERTS GRID & CARDS
// ============================================

export const AlertsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 16px;
`;

export const AlertCard = styled.div`
background: var(--background);
  border: 2px solid ${(props) => {
    if (props.$severity === INCIDENT_SEVERITY.FATAL) return "#7f1d1d";
    if (props.$severity === INCIDENT_SEVERITY.CRITICAL) return "#dc2626";
    return "#d97706";
  }};
  border-radius: 12px;
  overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  }
`;

export const AlertCardHeader = styled.div`
  background: ${(props) => {
    if (props.$severity === INCIDENT_SEVERITY.FATAL) return "#7f1d1d";
    if (props.$severity === INCIDENT_SEVERITY.CRITICAL) return "#dc2626";
    return "#d97706";
  }};
  padding: 12px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

export const AlertCardTitle = styled.span`
  font-weight: 600;
  color: white;
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const AlertCardBody = styled.div`
  padding: 16px;
`;

export const AlertInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
`;

export const AlertDescription = styled.p`
  font-size: 13px;
color: hsl(var(--foreground));

  line-height: 1.5;
  margin: 12px 0;
  padding: 12px;
background: var(--background);
  border-radius: 8px;
`;

export const AlertActions = styled.div`
  display: flex;
  gap: 8px;
  justify-content: flex-end;
`;

// ============================================
// INFO ROWS (for displaying incident details)
// ============================================

export const InfoRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  padding: 4px 0;
  font-size: 13px;
`;

export const InfoLabel = styled.span`
color: hsl(var(--foreground));
  font-weight: 500;
  text-transform: uppercase;
  font-size: 11px;
  letter-spacing: 0.5px;
`;

export const InfoValue = styled.span`
color: hsl(var(--foreground));
  font-weight: 500;
`;
