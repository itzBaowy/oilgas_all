import styled, { keyframes, css } from "styled-components";

// ============================================
// OIL TRANSACTION STYLED COMPONENTS
// Theme: Dark Industrial - Oil & Gas Edition
// ============================================

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
`;

const shimmer = keyframes`
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
`;

const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
`;

// ===== PAGE =====
export const PageContainer = styled.div`
  padding: 24px;
  min-height: 100%;
  background: var(--background);
  animation: ${fadeIn} 0.3s ease-out;
`;

// ===== FILTER SECTION =====
export const FilterBar = styled.div`
  display: flex;
  align-items: flex-end;
  gap: 12px;
  margin-bottom: 20px;
  padding: 16px 20px;
  background: var(--card);
  border-radius: 12px;
  border: 1px solid var(--border);
  flex-wrap: wrap;
`;

export const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 160px;
  flex: 1;
`;

export const FilterLabel = styled.label`
  font-size: 11px;
  font-weight: 600;
  color: var(--muted-foreground);
  text-transform: uppercase;
  letter-spacing: 0.8px;
`;

export const FilterSelect = styled.select`
  padding: 9px 14px;
  background: var(--background);
  border: 1px solid var(--border);
  border-radius: 8px;
  color: hsl(var(--foreground));
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;

  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }

  option {
    background: var(--background);
    color: hsl(var(--foreground));
  }
`;

export const FilterActions = styled.div`
  display: flex;
  gap: 8px;
  flex-shrink: 0;
`;

// ===== TABLE =====
export const TableCard = styled.div`
  background: var(--card);
  border-radius: 12px;
  border: 1px solid var(--border);
  overflow: hidden;
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

export const TableHead = styled.thead`
  background: linear-gradient(135deg, #1b70e8, #1d4ed8);
`;

export const TableRow = styled.tr`
  border-bottom: 1px solid var(--border);
  transition: all 0.2s ease;
  cursor: ${({ $clickable }) => ($clickable ? "pointer" : "default")};

  &:hover {
    background: rgba(59, 130, 246, 0.04);
  }

  &:last-child {
    border-bottom: none;
  }
`;

export const TableHeader = styled.th`
  padding: 14px 16px;
  text-align: left;
  font-size: 11px;
  font-weight: 700;
  color: #f0f4ff;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  white-space: nowrap;
`;

export const TableCell = styled.td`
  padding: 14px 16px;
  color: hsl(var(--foreground));
  font-size: 13px;
  vertical-align: middle;
`;

// ===== BADGES =====
export const TransactionTypeBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.2px;

  ${({ $type }) => {
    switch ($type) {
      case "EXTRACTION":
        return css`
          background: rgba(16, 185, 129, 0.12);
          color: #10b981;
        `;
      case "INSTRUMENT_TO_WAREHOUSE":
        return css`
          background: rgba(245, 158, 11, 0.12);
          color: #f59e0b;
        `;
      case "WAREHOUSE_TO_WAREHOUSE":
        return css`
          background: rgba(59, 130, 246, 0.12);
          color: #3b82f6;
        `;
      default:
        return css`
          background: rgba(107, 114, 128, 0.12);
          color: #9ca3af;
        `;
    }
  }}

  svg {
    width: 14px;
    height: 14px;
  }
`;

export const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.4px;

  ${({ $status }) => {
    switch ($status) {
      case "COMPLETED":
        return css`
          background: rgba(16, 185, 129, 0.12);
          color: #10b981;
        `;
      case "PENDING":
        return css`
          background: rgba(245, 158, 11, 0.12);
          color: #f59e0b;
          animation: ${pulse} 2s ease-in-out infinite;
        `;
      case "FAILED":
      case "CANCELLED":
        return css`
          background: rgba(239, 68, 68, 0.12);
          color: #ef4444;
        `;
      default:
        return css`
          background: rgba(107, 114, 128, 0.12);
          color: #9ca3af;
        `;
    }
  }}

  &::before {
    content: "";
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
  }
`;

export const CodeBadge = styled.span`
  font-family: "JetBrains Mono", "Courier New", monospace;
  font-size: 12px;
  font-weight: 600;
  color: #60a5fa;
  background: rgba(59, 130, 246, 0.08);
  padding: 3px 8px;
  border-radius: 4px;
`;

export const QuantityBadge = styled.span`
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: hsl(var(--foreground));
  font-size: 13px;

  small {
    font-weight: 400;
    color: var(--muted-foreground);
    font-size: 11px;
    margin-left: 2px;
  }
`;

export const EntityName = styled.div`
  font-size: 13px;
  color: hsl(var(--foreground));
  font-weight: 500;
  
  span {
    display: block;
    font-size: 11px;
    color: var(--muted-foreground);
    font-weight: 400;
    margin-top: 1px;
  }
`;

// ===== EMPTY & LOADING =====
export const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  color: var(--muted-foreground);

  svg {
    width: 56px;
    height: 56px;
    margin-bottom: 16px;
    opacity: 0.3;
    stroke-width: 1.5;
  }

  h3 {
    font-size: 16px;
    font-weight: 600;
    color: hsl(var(--foreground));
    margin-bottom: 6px;
  }

  p {
    font-size: 13px;
    text-align: center;
    max-width: 320px;
    line-height: 1.5;
  }
`;

export const SkeletonRow = styled.div`
  height: 52px;
  background: linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.03), transparent);
  background-size: 200% 100%;
  animation: ${shimmer} 1.5s ease-in-out infinite;
  border-bottom: 1px solid var(--border);
`;

// ===== DETAIL MODAL =====
export const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
  animation: ${fadeIn} 0.2s ease-out;
`;

export const ModalContent = styled.div`
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 16px;
  width: 100%;
  max-width: 580px;
  max-height: 85vh;
  overflow-y: auto;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
  animation: ${fadeIn} 0.3s ease-out;

  &::-webkit-scrollbar {
    width: 6px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: var(--border);
    border-radius: 3px;
  }
`;

export const ModalHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid var(--border);
`;

export const ModalTitle = styled.h2`
  font-size: 18px;
  font-weight: 600;
  color: hsl(var(--foreground));
  display: flex;
  align-items: center;
  gap: 10px;

  svg {
    color: #3b82f6;
  }
`;

export const ModalClose = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: var(--muted-foreground);
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: var(--accent);
    color: hsl(var(--foreground));
  }
`;

export const ModalBody = styled.div`
  padding: 24px;
`;

export const DetailSection = styled.div`
  margin-bottom: 20px;

  &:last-child {
    margin-bottom: 0;
  }
`;

export const DetailSectionTitle = styled.h3`
  font-size: 11px;
  font-weight: 700;
  color: var(--muted-foreground);
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--border);
`;

export const DetailGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;

  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

export const DetailItem = styled.div`
  ${({ $full }) => $full && "grid-column: 1 / -1;"}
`;

export const DetailLabel = styled.div`
  font-size: 11px;
  font-weight: 600;
  color: var(--muted-foreground);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
`;

export const DetailValue = styled.div`
  font-size: 14px;
  font-weight: 500;
  color: hsl(var(--foreground));
  word-break: break-word;
`;

export const FlowDiagram = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 20px;
  background: var(--background);
  border-radius: 10px;
  border: 1px solid var(--border);
`;

export const FlowNode = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  min-width: 100px;
  text-align: center;
`;

export const FlowNodeIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: ${({ $color }) => $color || "#3b82f6"}15;
  color: ${({ $color }) => $color || "#3b82f6"};
  border: 2px solid ${({ $color }) => $color || "#3b82f6"}30;

  svg {
    width: 22px;
    height: 22px;
  }
`;

export const FlowNodeLabel = styled.div`
  font-size: 12px;
  font-weight: 600;
  color: hsl(var(--foreground));
  max-width: 140px;
  word-break: break-word;
`;

export const FlowNodeSub = styled.div`
  font-size: 10px;
  color: var(--muted-foreground);
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

export const FlowArrow = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  color: ${({ $color }) => $color || "#3b82f6"};

  svg {
    width: 24px;
    height: 24px;
  }

  span {
    font-size: 11px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
`;

export const NoteBox = styled.div`
  padding: 12px 16px;
  background: var(--background);
  border-radius: 8px;
  border-left: 3px solid #3b82f6;
  font-size: 13px;
  color: hsl(var(--foreground));
  line-height: 1.5;
  font-style: italic;
`;
