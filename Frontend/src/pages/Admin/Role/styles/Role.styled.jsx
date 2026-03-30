import styled from "styled-components";

export const PageContainer = styled.div`
  padding: 24px;
  min-height: 100%;
background: var(--background);`;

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
  color: ${({ theme }) => theme.textPrimary};
  margin: 0;

  span {
    color: #a855f7; // Purple accent for roles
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
  min-width: 200px;
  flex: 1;
`;

export const FilterLabel = styled.label`
  font-size: 12px;
  color: ${({ theme }) => theme.textPrimary};
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

export const FilterInput = styled.input`
  padding: 10px 14px;
background: var(--background);
  border: 1px solid #374151;
  border-radius: 8px;
  color: #130101;
  font-size: 14px;
  transition: all 0.2s;

  &:focus {
    outline: none;
    border-color: #a855f7;
    box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.1);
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
  color: ${({ theme }) => theme.textPrimary};
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;

  &:focus {
    outline: none;
    border-color: #a855f7;
  }

  option {
    background: #1f2937;
  color: ${({ theme }) => theme.textPrimary};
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
  background: #2773de;
`;

export const TableRow = styled.tr`
  border-bottom: 1px solid #1f2937;
  transition: background 0.2s;

  &:hover {
    background: rgba(168, 85, 247, 0.05);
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
  color: #fcfdff;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

export const TableCell = styled.td`
  padding: 16px;
  color: ${({ theme }) => theme.textPrimary};
  font-size: 14px;
  vertical-align: middle;
`;

export const RoleTypeBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 500;
  text-transform: uppercase;
  background: ${({ $type }) => {
    switch ($type) {
      case "System":
        return "rgba(239, 68, 68, 0.15)";
      case "Protected":
        return "rgba(245, 158, 11, 0.15)";
      case "Custom":
        return "rgba(168, 85, 247, 0.15)";
      default:
        return "rgba(107, 114, 128, 0.15)";
    }
  }};
  color: ${({ $type }) => {
    switch ($type) {
      case "System":
        return "#ef4444";
      case "Protected":
        return "#f59e0b";
      case "Custom":
        return "#a855f7";
      default:
        return "#9ca3af";
    }
  }};
`;

export const PermissionBadge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 4px 8px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 500;
  background: rgba(59, 130, 246, 0.15);
  color: #3b82f6;
  margin-right: 4px;
  margin-bottom: 4px;
`;

export const PermissionCount = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  background: rgba(168, 85, 247, 0.15);
  color: #a855f7;
`;

export const UserCountBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
  background: rgba(16, 185, 129, 0.15);
  color: #10b981;
`;

export const ActionGroup = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;
`;

export const EmptyState = styled.div`
  padding: 80px 20px;
  text-align: center;
  color: #9ca3af;

  svg {
    width: 64px;
    height: 64px;
    margin-bottom: 16px;
    opacity: 0.5;
  }

  h3 {
    font-size: 18px;
    font-weight: 600;
    color: #e5e7eb;
    margin-bottom: 8px;
  }

  p {
    font-size: 14px;
    color: #6b7280;
  }
`;

export const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 80px 20px;
`;

export const LoadingSpinner = styled.div`
  width: 48px;
  height: 48px;
  border: 4px solid #1f2937;
  border-top-color: #a855f7;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

export const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  backdrop-filter: blur(2px);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  padding: 20px;
  animation: fadeIn 0.2s ease-out;

  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
`;

export const ModalContainer = styled.div`
background: var(--background);
  border-radius: 16px;
  border: 1px solid #1f2937;
  max-width: ${({ $maxWidth }) => $maxWidth || "600px"};
  width: 100%;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  animation: slideUp 0.3s ease-out;

  @keyframes slideUp {
    from {
      transform: translateY(20px);
      opacity: 0;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }
`;

export const ModalHeader = styled.div`
  padding: 24px;
  border-bottom: 1px solid #1f2937;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

export const ModalTitle = styled.h2`
  font-size: 20px;
  font-weight: 600;
color: hsl(var(--foreground));
  margin: 0;
`;

export const ModalBody = styled.div`
  padding: 24px;
  overflow-y: auto;
  flex: 1;
`;

export const ModalFooter = styled.div`
  padding: 24px;
  border-top: 1px solid #1f2937;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
`;

export const FormGroup = styled.div`
  margin-bottom: 20px;
`;

export const FormLabel = styled.label`
  display: block;
  font-size: 14px;
  font-weight: 500;
color: hsl(var(--foreground));
  margin-bottom: 8px;

  span {
    color: #ef4444;
    margin-left: 2px;
  }
`;

export const FormInput = styled.input`
  width: 100%;
  padding: 12px 14px;
background: var(--background);
  border: 1px solid #374151;
  border-radius: 8px;
color: hsl(var(--foreground));
  font-size: 14px;
  transition: all 0.2s;

  &:focus {
    outline: none;
    border-color: #a855f7;
    box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.1);
  }

  &::placeholder {
    color: #6b7280;
  }

  &:disabled {
background: var(--background);
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

export const FormTextarea = styled.textarea`
  width: 100%;
  padding: 12px 14px;
background: var(--background);
  border: 1px solid #374151;
  border-radius: 8px;
color: hsl(var(--foreground));
  font-size: 14px;
  resize: vertical;
  min-height: 80px;
  font-family: inherit;
  transition: all 0.2s;

  &:focus {
    outline: none;
    border-color: #a855f7;
    box-shadow: 0 0 0 3px rgba(168, 85, 247, 0.1);
  }

  &::placeholder {
    color: #6b7280;
  }
`;

export const PermissionSection = styled.div`
  margin-bottom: 24px;
`;

export const PermissionCategoryTitle = styled.h3`
  font-size: 14px;
  font-weight: 600;
color: hsl(var(--foreground));
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const PermissionGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 12px;
`;

export const PermissionCheckbox = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
background: var(--background);
  border: 1px solid #374151;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  font-size: 13px;
color: hsl(var(--foreground));

  &:hover {
    border-color: #a855f7;
    background: rgba(168, 85, 247, 0.05);
  }

  input[type="checkbox"] {
    width: 16px;
    height: 16px;
    cursor: pointer;
    accent-color: #a855f7;
  }

  input[type="checkbox"]:checked + span {
    color: #a855f7;
    font-weight: 500;
  }
`;
