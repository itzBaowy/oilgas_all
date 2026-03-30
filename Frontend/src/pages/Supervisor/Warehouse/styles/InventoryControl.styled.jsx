import styled from "styled-components";

// ============================================
// INVENTORY CONTROL STYLED COMPONENTS
// Theme: Dark Industrial (Oil & Gas)
// Đồng bộ với Equipment/Instrument module
// ============================================

export const PageContainer = styled.div`
  padding: 24px;
  min-height: 100%;
  background: var(--background);

  width: 100%;
  max-width: 1400px;   // 👉 gọn lại
  margin: 0 auto;      // 👉 canh giữa
`;

export const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

export const PageTitle = styled.h1`
  font-size: 28px;
  font-weight: 600;
color: hsl(var(--foreground));
  margin: 0;

  span {
    color: #3b82f6;
  }
`;

export const PageSubtitle = styled.p`
  font-size: 14px;
  color: #9ca3af;
  margin: 4px 0 0 0;
`;

// Filter Section
export const FilterSection = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 20px;
  padding: 16px;
background: var(--background);
  border-radius: 12px;
  border: 1px solid #1f2937;
`;

export const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 150px;
  flex: 1;
`;

export const FilterLabel = styled.label`
  font-size: 12px;
color: hsl(var(--foreground));
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

export const FilterInput = styled.input`
  padding: 10px 14px;
background: var(--background);
  border: 1px solid #374151;
  border-radius: 8px;
color: hsl(var(--foreground));
  font-size: 14px;
  transition: all 0.2s;

  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }

  &::placeholder {
    color: #6b7280;
  }
`;

export const FilterSelect = styled.select`
  padding: 10px 14px;
background: var(--background);
  border: 1px solid #374151;
  border-radius: 8px;
color: hsl(var(--foreground));
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;

  &:focus {
    outline: none;
    border-color: #3b82f6;
  }

  option {
background: var(--background);
color: hsl(var(--foreground));
  }
`;

export const TableContainer = styled.div`
  overflow-x: auto;
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;

  @media (max-width: 768px) {
    display: block;
  }
`;

export const TableHead = styled.thead`
  background: #1b70e8;

  @media (max-width: 768px) {
    display: none;
  }
`;

export const TableRow = styled.tr`
  border-bottom: 1px solid #1f2937;
  transition: background 0.2s;

  &:hover {
    background: rgba(59, 130, 246, 0.05);
  }

  @media (max-width: 768px) {
    display: block;
    margin-bottom: 16px;
    border: 1px solid #1f2937;
    border-radius: 12px;
    padding: 12px;
  }
`;

export const TableHeader = styled.th`
  padding: 16px;
  text-align: left;
  font-size: 12px;
  font-weight: 600;
  color: #e8ebf1;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

export const TableCell = styled.td`
  padding: 16px;
  color: hsl(var(--foreground));
  font-size: 14px;

  @media (max-width: 768px) {
    display: flex;
    justify-content: space-between;
    padding: 8px 0;

    white-space: normal; // ✅ cho xuống dòng

    &::before {
      content: attr(data-label);
      font-weight: 600;
      color: #9ca3af;
    }
  }
`;
export const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  background: ${({ $status }) => {
    switch ($status) {
      case "IN_STOCK":
        return "rgba(16, 185, 129, 0.15)";
      case "LOW_STOCK":
        return "rgba(245, 158, 11, 0.15)";
      case "OUT_OF_STOCK":
        return "rgba(239, 68, 68, 0.15)";
      case "RESERVED":
        return "rgba(59, 130, 246, 0.15)";
      default:
        return "rgba(107, 114, 128, 0.15)";
    }
  }};
  color: ${({ $status }) => {
    switch ($status) {
      case "IN_STOCK":
        return "#10b981";
      case "LOW_STOCK":
        return "#f59e0b";
      case "OUT_OF_STOCK":
        return "#ef4444";
      case "RESERVED":
        return "#3b82f6";
      default:
        return "#9ca3af";
    }
  }};

  &::before {
    content: "";
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: currentColor;
  }
`;

export const ActionGroup = styled.div`
  display: flex;
  gap: 8px;
`;

export const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #6b7280;

  svg {
    width: 64px;
    height: 64px;
    margin-bottom: 16px;
    opacity: 0.5;
  }

  h3 {
    font-size: 18px;
    font-weight: 500;
    color: #9ca3af;
    margin-bottom: 8px;
  }

  p {
    font-size: 14px;
    text-align: center;
    max-width: 400px;
  }
`;

export const LoadingContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #3b82f6;
`;

export const LoadingSpinner = styled.div`
  width: 40px;
  height: 40px;
  border: 3px solid #1f2937;
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

export const CodeBadge = styled.span`
  font-family: 'JetBrains Mono', 'Courier New', monospace;
  color: #3b82f6;
  font-weight: 600;
  font-size: 13px;
`;

export const EquipmentCode = styled(CodeBadge)`
  color: #10b981;
`;

export const QuantityBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
color: hsl(var(--foreground));
  font-size: 14px;
`;
