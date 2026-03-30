import styled, { keyframes, css } from "styled-components";

// ============================================
// TASK CARD STYLED COMPONENTS
// ============================================

const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(15px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const pulse = keyframes`
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.6; transform: scale(1.3); }
`;

// ============================================
// SEVERITY / PRIORITY COLORS
// ============================================
const getSeverityColor = (severity) => {
  switch (severity?.toUpperCase()) {
    case "CRITICAL": return "#ef4444";
    case "WARNING":  return "#f59e0b";
    case "FATAL":    return "#a855f7";
    default:         return "#6b7280";
  }
};

const getStatusColor = (status) => {
  switch (status?.toUpperCase()) {
    case "OPEN":         return "#3b82f6";
    case "ACKNOWLEDGED": return "#6366f1";
    case "PENDING VERIFICATION":
    case "PENDING_VERIFICATION":
    case "IN PROGRESS":
    case "IN_PROGRESS":
    case "VERIFYING":    return "#f59e0b";
    case "RESOLVED":     return "#10b981";
    default:             return "#6b7280";
  }
};

// ============================================
// CARD WRAPPER
// ============================================

export const CardWrapper = styled.div`
  background: var(--card, #111827);
  border-radius: 16px;
  border: 1px solid #1f2937;
  overflow: hidden;
  transition: all 0.3s ease;
  position: relative;
  display: flex;
  flex-direction: column;
  animation: ${fadeInUp} 0.4s ease-out both;
  animation-delay: ${({ $index }) => ($index || 0) * 0.07}s;

  &:hover {
    border-color: #3b82f6;
    transform: translateY(-3px);
    box-shadow: 0 12px 40px rgba(59, 130, 246, 0.15);
  }
`;

// ============================================
// CARD TOP ROW (badges + time)
// ============================================

export const CardTopRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px 0;
  gap: 8px;
`;

export const BadgeGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
`;

export const SeverityBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  background: ${({ $severity }) =>
    `${getSeverityColor($severity)}22`};
  color: ${({ $severity }) => getSeverityColor($severity)};
  border: 1px solid ${({ $severity }) =>
    `${getSeverityColor($severity)}44`};

  svg {
    width: 12px;
    height: 12px;
  }
`;

export const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  background: ${({ $status }) =>
    `${getStatusColor($status)}22`};
  color: ${({ $status }) => getStatusColor($status)};
  border: 1px solid ${({ $status }) =>
    `${getStatusColor($status)}44`};

  svg {
    width: 12px;
    height: 12px;
  }
`;

export const TimeAgo = styled.span`
  font-size: 12px;
  color: #6b7280;
  white-space: nowrap;
  display: flex;
  align-items: center;
  gap: 5px;

  svg {
    width: 13px;
    height: 13px;
  }
`;

// ============================================
// CARD BODY
// ============================================

export const CardBody = styled.div`
  padding: 12px 16px 14px;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

export const CardTitle = styled.h3`
  font-size: 16px;
  font-weight: 700;
  color: #f1f5f9;
  margin: 0;
  line-height: 1.3;
`;

export const EquipmentRow = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #9ca3af;
  margin-top: 2px;

  svg {
    width: 13px;
    height: 13px;
    color: #6b7280;
    flex-shrink: 0;
  }
`;

export const DescriptionText = styled.p`
  font-size: 13px;
  color: #6b7280;
  margin: 6px 0 0;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

// ============================================
// CARD FOOTER ("Fix Now" Button)
// ============================================

export const CardFooter = styled.div`
  padding: 0 16px 14px;
`;

export const FixNowButton = styled.button`
  width: 100%;
  padding: 10px;
  border-radius: 10px;
  border: 1px solid #374151;
  background: transparent;
  color: #e5e7eb;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  letter-spacing: 0.3px;

  &:hover {
    border-color: #3b82f6;
    background: rgba(59, 130, 246, 0.1);
    color: #60a5fa;
  }

  &:active {
    transform: scale(0.98);
  }
`;
