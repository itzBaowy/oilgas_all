/**
 * BADGE STYLED COMPONENTS - INCIDENT MODULE
 * 
 * Styles for Status and Severity badges
 */

import styled from "styled-components";

// ============================================
// STATUS BADGE
// ============================================

export const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 500;
  text-transform: capitalize;
  background: ${(props) => props.$bg || "#334155"};
  color: ${(props) => props.$color || "#f1f5f9"};
  border: 1px solid ${(props) => props.$border || "transparent"};
`;

// ============================================
// SEVERITY BADGE
// ============================================

export const SeverityBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  background: ${(props) => props.$bg || "#334155"};
  color: ${(props) => props.$color || "#f1f5f9"};
`;

export const SeverityDot = styled.span`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
  animation: ${(props) => (props.$pulse ? "pulse 1.5s ease-in-out infinite" : "none")};

  @keyframes pulse {
    0%,
    100% {
      opacity: 1;
      transform: scale(1);
    }
    50% {
      opacity: 0.6;
      transform: scale(1.2);
    }
  }
`;
