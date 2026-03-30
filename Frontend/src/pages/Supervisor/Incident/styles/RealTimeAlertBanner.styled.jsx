/**
 * REAL-TIME ALERT BANNER - STYLED COMPONENTS
 * 
 * Page-specific styles for RealTimeAlertBanner.jsx
 */

import styled, { keyframes } from "styled-components";
import { INCIDENT_SEVERITY } from "@/messages/incidentConstants";

// ============================================
// ANIMATIONS
// ============================================

export const pulseAnimation = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
`;

export const slideIn = keyframes`
  from {
    transform: translateY(-100%);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
`;

// ============================================
// BANNER CONTAINER
// ============================================

export const BannerContainer = styled.div`
  position: fixed;
  top: 64px; /* Below topbar */
  left: ${(props) => (props.$sidebarCollapsed ? "80px" : "260px")};
  right: 0;
  z-index: 100;
  animation: ${slideIn} 0.3s ease-out;
  transition: left 0.3s ease;

  @media (max-width: 768px) {
    left: 0;
  }
`;

export const AlertBanner = styled.div`
  background: ${(props) => {
    if (props.$severity === INCIDENT_SEVERITY.FATAL) return "linear-gradient(135deg, #7f1d1d 0%, #991b1b 100%)";
    if (props.$severity === INCIDENT_SEVERITY.CRITICAL) return "linear-gradient(135deg, #dc2626 0%, #ef4444 100%)";
    return "linear-gradient(135deg, #d97706 0%, #f59e0b 100%)";
  }};
  color: white;
  padding: 12px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  animation: ${(props) => (props.$pulse ? pulseAnimation : "none")} 2s ease-in-out infinite;
`;

export const AlertContent = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
`;

export const AlertIcon = styled.div`
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const AlertInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

export const AlertTitle = styled.span`
  font-weight: 600;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const AlertCount = styled.span`
  background: rgba(255, 255, 255, 0.3);
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
`;

export const AlertMessage = styled.span`
  font-size: 13px;
  opacity: 0.9;
`;

export const AlertActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const DismissButton = styled.button`
  background: rgba(255, 255, 255, 0.2);
  border: none;
  color: white;
  padding: 6px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s;

  &:hover {
    background: rgba(255, 255, 255, 0.3);
  }
`;

// ============================================
// ALERTS LIST (EXPANDED VIEW)
// ============================================

export const AlertsList = styled.div`
  background: #1e293b;
  border-bottom: 1px solid #334155;
  max-height: ${(props) => (props.$expanded ? "300px" : "0")};
  overflow: hidden;
  transition: max-height 0.3s ease;
`;

export const AlertItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  border-bottom: 1px solid #334155;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: #334155;
  }
`;

export const AlertItemInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const AlertItemId = styled.span`
  font-size: 12px;
  color: #3b82f6;
  font-family: monospace;
`;

export const AlertItemName = styled.span`
  font-size: 14px;
  color: #f1f5f9;
  font-weight: 500;
`;

export const AlertItemDesc = styled.span`
  font-size: 12px;
  color: #94a3b8;
`;

export const SeverityBadge = styled.span`
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  background: ${(props) => {
    if (props.$severity === INCIDENT_SEVERITY.FATAL) return "#7f1d1d";
    if (props.$severity === INCIDENT_SEVERITY.CRITICAL) return "#dc2626";
    return "#d97706";
  }};
  color: white;
`;
