import styled from "styled-components";

// ============================================
// USER MANAGEMENT STYLED COMPONENTS
// Theme: Dark Industrial (Oil & Gas)
// ============================================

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
    color: hsl(var(--muted-foreground));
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

  /* Mobile: ẩn table layout, chuyển sang block để card hoạt động */
  @media (max-width: 768px) {
    display: block;

    tbody {
      display: block;
    }
  }
`;

export const TableHead = styled.thead`
  background: #1b70e8;

  /* Ẩn header trên mobile — label sẽ hiện qua ::before trên TableCell */
  @media (max-width: 768px) {
    display: none;
  }
`;

export const TableRow = styled.tr`
  border-bottom: 1px solid #1f2937;
  transition: background 0.15s;

  &:hover {
    background: rgba(255, 255, 255, 0.02);
  }

  /* Mobile: mỗi row trở thành 1 card */
  @media (max-width: 768px) {
    display: block;
    margin: 12px;
    border: 1px solid #1f2937;
    border-radius: 12px;
    padding: 12px;
    background: rgba(255, 255, 255, 0.03);

    &:hover {
      background: rgba(255, 255, 255, 0.05);
    }
  }
`;

export const TableHeader = styled.th`
  padding: 16px;
  text-align: left;
  font-size: 12px;
  font-weight: 600;
  color: #fbfdff;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

export const TableCell = styled.td`
  padding: 16px;
  font-size: 14px;
  color: hsl(var(--foreground));

  /* Mobile: mỗi cell thành 1 dòng label ↔ value */
  @media (max-width: 768px) {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 4px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);

    /* Ẩn đường kẻ ở cell cuối */
    &:last-child {
      border-bottom: none;
    }

    /* Label lấy từ data-label */
    &::before {
      content: attr(data-label);
      font-size: 11px;
      font-weight: 600;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      flex-shrink: 0;
      margin-right: 12px;
    }
  }
`;

export const UserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

export const UserDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

export const UserName = styled.span`
  font-size: 14px;
  font-weight: 500;
  color: hsl(var(--foreground));
`;

export const UserEmail = styled.span`
  font-size: 12px;
  color: #6b7280;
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
      case "ACTIVE":
        return "rgba(16, 185, 129, 0.15)";
      case "INACTIVE":
        return "rgba(107, 114, 128, 0.15)";
      default:
        return "rgba(107, 114, 128, 0.15)";
    }
  }};
  color: ${({ $status }) => {
    switch ($status) {
      case "ACTIVE":
        return "#10b981";
      case "INACTIVE":
        return "#9ca3af";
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

export const RoleBadge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  background: var(--background);
  color: #3b82f6;
`;

export const ActionGroup = styled.div`
  display: flex;
  gap: 8px;

  /* Mobile: căn phải */
  @media (max-width: 768px) {
    justify-content: flex-end;
    width: 100%;
  }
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

export const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;

  label {
    font-size: 14px;
    font-weight: 500;
    color: hsl(var(--foreground));
  }

  input,
  select,
  textarea {
    width: 100%;
    padding: 10px;
    background: var(--background);
    border: 1px solid #475569;
    border-radius: 6px;
    color: hsl(var(--foreground));
    outline: none;
    transition: all 0.2s;

    &:focus {
      border-color: #3b82f6;
      box-shadow: 0 0 0 1px #3b82f6;
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }
`;