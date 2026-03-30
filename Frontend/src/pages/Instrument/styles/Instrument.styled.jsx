import styled, { keyframes, css } from "styled-components";

// Keyframes animations (defined first to avoid reference errors)
const slideDown = keyframes`
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

// ============================================
// INSTRUMENT MANAGEMENT STYLED COMPONENTS
// Theme: Dark Industrial (Oil & Gas)
// Layout: Card Grid (per SRS_v2 3.2.1.2)
// ============================================

export const PageContainer = styled.div`
  padding: 24px;
  min-height: 100%;
  background: var(--background);

  width: 100%;
  max-width: 1400px;   // 🔥
  margin: 0 auto;      // 🔥 canh giữa
`;

// Page Header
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

  @media (max-width: 640px) {
    font-size: 22px;
  }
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

  @media (max-width: 640px) {
    flex-direction: column;
    gap: 16px;
  }
`;

export const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 150px;
  flex: 1;
  animation: ${slideDown} 0.3s ease-out both;
  animation-delay: ${({ $index }) => ($index || 0) * 0.05}s;

  @media (max-width: 640px) {
    min-width: 100%;
    flex: none;
  }
`;

export const FilterLabel = styled.label`
  font-size: 12px;
  color: #9ca3af;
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
  transition: all 0.25s ease;

  &:hover {
    border-color: #4b5563;
    background: rgba(168, 85, 247, 0.05);
  }

  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15), 0 0 20px rgba(59, 130, 246, 0.1);
  }

  &::placeholder {
    color: #6b7280;
  }
`;

export const FilterSelect = styled.select`
  padding: 10px 14px;
  padding-right: 36px;
background: var(--background);
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%239ca3af' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  appearance: none;
  border: 1px solid #374151;
  border-radius: 8px;
color: hsl(var(--foreground));
  font-size: 14px;
  cursor: pointer;
  transition: all 0.25s ease;

  &:hover {
    border-color: #4b5563;
    background-color: #263244;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%233b82f6' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  }

  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15), 0 0 20px rgba(59, 130, 246, 0.1);
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%233b82f6' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  }

  option {
    background: #1f2937;
    color: #ffffff;
    padding: 8px;
  }
`;

// ============================================
// CARD LAYOUT
// ============================================

export const CardGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); // 🔥
  gap: 20px;
`;

const pulse = keyframes`
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.6;
    transform: scale(1.3);
  }
`;

const typeGradients = {
  "Offshore Platform": "linear-gradient(135deg, #0f4c75 0%, #1a237e 100%)",
  "Onshore Rig": "linear-gradient(135deg, #33691e 0%, #1b5e20 100%)",
  "FPSO": "linear-gradient(135deg, #4a148c 0%, #311b92 100%)",
  "Jack-up Rig": "linear-gradient(135deg, #bf360c 0%, #b71c1c 100%)",
  "Semi-submersible": "linear-gradient(135deg, #006064 0%, #004d40 100%)",
};

export const InstrumentCard = styled.div`
  background: var(--background);
  border-radius: 16px;
  border: 1px solid #1f2937;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  height: 100%;

  min-width: 0;   // 🔥 fix grid overflow
`;

export const CardHeader = styled.div`
  padding: 20px 20px 16px;
  min-height: 108px;
  background: ${({ $type }) => typeGradients[$type] || typeGradients["Offshore Platform"]};
  position: relative;
  overflow: hidden;

  &::after {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(180deg, transparent 50%, rgba(17, 24, 39, 0.5) 100%);
  }
`;

export const CardHeaderContent = styled.div`
  position: relative;
  z-index: 1;

  /* Keep left title block and right type badge stable across cards */
  & > div > div:first-child {
    min-width: 0;
    flex: 1;
  }
`;

export const CardTitle = styled.h3`
  font-size: 18px;
  font-weight: 600;
  color: #ffffff;
  margin: 0 0 4px 0;
  line-height: 1.3;
  min-height: calc(1.3em * 2);
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  word-break: break-word;
`;

export const CardCode = styled.span`
  display: block;
  font-size: 12px;
  font-family: "JetBrains Mono", "Fira Code", monospace;
  color: rgba(255, 255, 255, 0.7);
  letter-spacing: 0.5px;
`;

export const CardBody = styled.div`
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1;
  min-height: 0;
`;

export const CardInfoRow = styled.div`
  display: flex;
  align-items: flex-start; // 🔥 để text dài không lệch
  gap: 8px;
  min-height: 42px;
  font-size: 13px;
  color: #9ca3af;

  svg {
    flex-shrink: 0;
    margin-top: 2px;
  }

  span {
    min-width: 0;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    line-height: 1.45;
  }
`;

export const CardMetaRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-top: 8px;
  border-top: 1px solid #1f2937;
`;

export const CardFooter = styled.div`
  padding: 12px 20px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  border-top: 1px solid #1f2937;
  margin-top: auto;

  @media (max-width: 640px) {
    flex-direction: column;   // 🔥 xuống dòng
    align-items: stretch;
  }
`;
export const CardActions = styled.div`
  display: flex;
  gap: 6px;
  flex-wrap: wrap;

  @media (max-width: 640px) {
    justify-content: space-between; // hoặc center
  }
`;
// Status Badge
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
      case "Active":
        return "rgba(16, 185, 129, 0.15)";
      case "Inactive":
        return "rgba(107, 114, 128, 0.15)";
      case "Maintenance":
        return "rgba(245, 158, 11, 0.15)";
      case "Decommissioned":
        return "rgba(239, 68, 68, 0.15)";
      default:
        return "rgba(107, 114, 128, 0.15)";
    }
  }};
  color: ${({ $status }) => {
    switch ($status) {
      case "Active":
        return "#10b981";
      case "Inactive":
        return "#9ca3af";
      case "Maintenance":
        return "#f59e0b";
      case "Decommissioned":
        return "#ef4444";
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
    ${({ $status }) => $status === "Active" && css`animation: ${pulse} 2s ease-in-out infinite;`}
  }
`;

// Type Badge for cards
export const TypeBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  max-width: 140px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex-shrink: 0;
  background: rgba(255, 255, 255, 0.15);
  color: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(4px);
`;

// Role Badge for Engineers
export const RoleBadge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  background: ${({ $role }) =>
    $role === "Primary" ? "rgba(59, 130, 246, 0.15)" : "rgba(156, 163, 175, 0.15)"};
  color: ${({ $role }) => ($role === "Primary" ? "#3b82f6" : "#9ca3af")};
`;

// Engineer Count Badge
export const EngineerCountBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  cursor: default;
  transition: all 0.2s;
  background: ${({ $count }) =>
    $count > 0 ? "rgba(16, 185, 129, 0.15)" : "rgba(156, 163, 175, 0.1)"};
  color: ${({ $count }) => ($count > 0 ? "#10b981" : "#6b7280")};
  border: 1px solid ${({ $count }) => ($count > 0 ? "rgba(16, 185, 129, 0.3)" : "transparent")};
`;

// Action Group
export const ActionGroup = styled.div`
  display: flex;
  gap: 8px;
`;

// Empty State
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

// Loading State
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

// Engineer List in Detail/Assign Modal
export const EngineerList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
`;

export const EngineerItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  padding: 12px 16px;
  background: #1f2937;
  border-radius: 8px;
  border: 1px solid #374151;

  min-width: 0; // 🔥
`;

export const EngineerInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

export const EngineerAvatar = styled.div`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6 0%, #1e40af 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  font-weight: 600;
  font-size: 14px;
`;

export const EngineerDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0; // 🔥
`;

export const EngineerName = styled.span`
  font-size: 14px;
  font-weight: 500;
  color: #e5e7eb;

  word-break: break-word;
`;

export const EngineerEmail = styled.span`
  font-size: 12px;
  color: #6b7280;

  word-break: break-word;
`;

// Detail View Styles
export const DetailSection = styled.div`
  margin-bottom: 24px;

  &:last-child {
    margin-bottom: 0;
  }
`;

export const DetailSectionTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: #3b82f6;
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 1px solid #1f2937;
  display: flex;
  align-items: center;
  gap: 8px;

  svg {
    width: 18px;
    height: 18px;
  }
`;

export const DetailGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }

  & > * {
    min-width: 0;   // 🔥 cực kỳ quan trọng
  }
`;

export const DetailItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const DetailLabel = styled.span`
  font-size: 12px;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

export const DetailValue = styled.span`
  font-size: 14px;
  color: #e5e7eb;
  font-weight: 500;

  word-break: break-word;   // 🔥
  white-space: normal;      // 🔥
`;

// Pagination wrapper
export const PaginationWrapper = styled.div`
  margin-top: 24px;
`;
