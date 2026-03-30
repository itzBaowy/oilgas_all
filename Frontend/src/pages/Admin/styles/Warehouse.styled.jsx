import styled from "styled-components";

const STATUS_COLORS = {
  ACTIVE: { bg: "rgba(34,197,94,0.15)", color: "#10b981" },
  MAINTENANCE: { bg: "rgba(249,115,22,0.15)", color: "#f97316" },
  INACTIVE: { bg: "rgba(239,68,68,0.15)", color: "#ef4444" },
};

export const PageContainer = styled.div`
  padding: 24px;
  min-height: 100%;
background: var(--background);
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
background: var(--background);
  border-radius: 12px;
  border: 1px solid #1f2937;
  overflow: hidden;
`;

export const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
`;

export const TableHead = styled.thead`
background: #1b70e8;
`;

export const TableRow = styled.tr`
  border-bottom: 1px solid #1f2937;
  transition: background 0.2s;

  &:hover {
    background: rgba(59, 130, 246, 0.05);
  }

  &:last-child {
    border-bottom: none;
  }
`;

export const TableHeader = styled.th`
  padding: 16px;
  text-align: left;
  font-size: 12px;
  font-weight: 600;
  color: #eef1f7;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

export const TableCell = styled.td`
  padding: 16px;
  color: hsl(var(--foreground));
  font-size: 14px;
  vertical-align: middle;
`;

export const CapacityWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

export const CapacitySection = styled.div`
  margin-bottom: ${({ $withSpacing }) => ($withSpacing ? "8px" : "0")};
`;

export const CapacityLabel = styled.span`
  display: block;
  margin-bottom: 4px;
  font-size: 12px;
  font-weight: 500;
  color: hsl(var(--foreground));
`;

export const CapacityValue = styled.span`
  font-size: 13px;
  font-weight: 500;
  color: hsl(var(--foreground));
`;

export const CapacityBarBg = styled.div`
  height: 6px;
  background: rgba(255,255,255,0.1);
  border-radius: 999px;
  overflow: hidden;
`;

export const CapacityBar = styled.div`
  height: 100%;
  width: ${({ $percent }) => $percent}%;
  background: ${({ $isOil }) => 
    $isOil 
      ? 'linear-gradient(90deg, #3b82f6, #60a5fa)' 
      : 'linear-gradient(90deg, #f97316, #fb923c)'
  };
  transition: width 0.3s ease;
`;

export const CapacityText = styled.span`
  font-size: 12px;
color: hsl(var(--foreground));
`;

export const TooltipTitle = styled.p`
  margin: 0 0 8px;
  font-weight: 600;
`;

export const TooltipStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const TooltipMetric = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

export const TooltipMetricLabel = styled.p`
  margin: 0;
  font-size: 14px;
  font-weight: 500;
`;

export const TooltipMetricText = styled.p`
  margin: 0;
  font-size: 12px;
  color: #9ca3af;
`;


export const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  background: ${({ $status }) => STATUS_COLORS[$status]?.bg || "rgba(107, 114, 128, 0.15)"};
  color: ${({ $status }) => STATUS_COLORS[$status]?.color || "#9ca3af"};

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
color: hsl(var(--foreground));

  svg {
    width: 64px;
    height: 64px;
    margin-bottom: 16px;
    opacity: 0.5;
  }

  h3 {
    font-size: 18px;
    font-weight: 500;
color: hsl(var(--foreground));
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


export const FormContainer = styled.div`
background: var(--background);
  border-radius: 12px;
  border: 1px solid #1f2937;
  padding: 24px;
  max-width: 900px;
`;

export const FormGroup = styled.div`
background: var(--background);

  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 20px;

  label {
    font-size: 13px;
    font-weight: 500;
color: hsl(var(--foreground));
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  input,
  select,
  textarea {
    padding: 12px 16px;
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

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }

  textarea {
    min-height: 100px;
    resize: vertical;
    font-family: inherit;
  }

  select {
    cursor: pointer;

    option {
background: var(--background);
color: hsl(var(--foreground));
    }
  }
`;

export const ButtonGroup = styled.div`
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1px solid #1f2937;
`;