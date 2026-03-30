import styled, { keyframes, css } from "styled-components";

// ============================================
// ANIMATIONS
// ============================================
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

const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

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

// EQUIPMENT MANAGEMENT STYLED COMPONENTS
// Theme: Dark Industrial (Oil & Gas)
// SHARED MODULE - Used by Equipment pages

// Page Container
export const PageContainer = styled.div`
  padding: 24px;
  min-height: 100%;
background: var(--background);

  @media (max-width: 640px) {
    padding: 16px;
  }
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
    background-color: rgba(168, 85, 247, 0.05);
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%233b82f6' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  }

  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15), 0 0 20px rgba(59, 130, 246, 0.1);
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%233b82f6' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
  }

  option {
background: var(--background);
color: hsl(var(--foreground));
    padding: 8px;
  }
`;

// Table Styles
export const TableContainer = styled.div`
background: var(--background);
  border-radius: 12px;
  border: 1px solid #1f2937;
  overflow-x: hidden;
   width: 100%;
  min-width: 0; 
  -webkit-overflow-scrolling: touch;

  /* Scrollbar styling for better UX */
  &::-webkit-scrollbar {
    height: 6px;
  }
  &::-webkit-scrollbar-track {
    background: #1f2937;
    border-radius: 3px;
  }
  &::-webkit-scrollbar-thumb {
    background: #374151;
    border-radius: 3px;
  }
  &::-webkit-scrollbar-thumb:hover {
    background: #4b5563;
  }
`;

export const Table = styled.table`
background: var(--background);
table-layout: fixed; 
  width: 100%;
  border-collapse: collapse;
`;

export const TableHead = styled.thead`
 background: #1b70e8;
`;

export const TableRow = styled.tr`
  border-bottom: 1px solid #1f2937;
  transition: background 0.2s;
  animation: ${fadeInUp} 0.3s ease-out both;
  animation-delay: ${({ $index }) => ($index || 0) * 0.05}s;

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
  color: #f8fafe;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

export const TableCell = styled.td`
  padding: 16px;
color: hsl(var(--foreground));
  font-size: 14px;
  vertical-align: middle;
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

// Action Group - wrapper for action buttons
export const ActionGroup = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;

  @media (max-width: 480px) {
    gap: 4px;
  }
`;

// Pagination
export const PaginationContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background: #1f2937;
  border-top: 1px solid #374151;

  @media (max-width: 640px) {
    flex-direction: column;
    gap: 12px;
  }
`;

export const PaginationInfo = styled.span`
  color: #9ca3af;
  font-size: 14px;
`;

export const PaginationButtons = styled.div`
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

// Modal Styles
export const ModalOverlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.7);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
`;

export const ModalContent = styled.div`
  background: #111827;
  border-radius: 16px;
  border: 1px solid #1f2937;
  width: 100%;
  max-width: ${({ $size }) => {
    switch ($size) {
      case "sm":
        return "400px";
      case "lg":
        return "800px";
      case "xl":
        return "1000px";
      default:
        return "600px";
    }
  }};
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);

  @media (max-width: 640px) {
    max-width: calc(100vw - 32px);
    border-radius: 12px;
    max-height: 85vh;
  }
`;

export const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid #1f2937;

  @media (max-width: 640px) {
    padding: 16px;
  }
`;

export const ModalTitle = styled.h2`
  font-size: 20px;
  font-weight: 600;
  color: #ffffff;
  margin: 0;
`;

export const ModalCloseButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: none;
  background: #1f2937;
  color: #9ca3af;
  cursor: pointer;
  transition: all 0.2s;

  &:hover {
    background: #374151;
    color: #ffffff;
  }
`;

export const ModalBody = styled.div`
  padding: 24px;

  @media (max-width: 640px) {
    padding: 16px;
  }
`;

export const ModalFooter = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid #1f2937;

  @media (max-width: 640px) {
    padding: 16px;
    flex-wrap: wrap;
  }
`;

// Form Styles
export const FormGroup = styled.div`
  margin-bottom: 20px;
`;

export const FormLabel = styled.label`
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #e5e7eb;
  margin-bottom: 8px;

  span {
    color: #ef4444;
  }
`;

export const FormInput = styled.input`
  width: 100%;
  padding: 12px 16px;
  background: #1f2937;
  border: 1px solid ${({ $error }) => ($error ? "#ef4444" : "#374151")};
  border-radius: 10px;
  color: #ffffff;
  font-size: 14px;
  transition: all 0.2s;

  &:focus {
    outline: none;
    border-color: ${({ $error }) => ($error ? "#ef4444" : "#3b82f6")};
    box-shadow: 0 0 0 3px
      ${({ $error }) =>
    $error ? "rgba(239, 68, 68, 0.1)" : "rgba(59, 130, 246, 0.1)"};
  }

  &::placeholder {
    color: #6b7280;
  }

  &:disabled {
    background: #111827;
    cursor: not-allowed;
  }
`;

export const FormSelect = styled.select`
  width: 100%;
  padding: 12px 16px;
  background: #1f2937;
  border: 1px solid ${({ $error }) => ($error ? "#ef4444" : "#374151")};
  border-radius: 10px;
  color: #ffffff;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;

  &:focus {
    outline: none;
    border-color: ${({ $error }) => ($error ? "#ef4444" : "#3b82f6")};
  }

  option {
    background: #1f2937;
    color: #ffffff;
  }
`;

export const FormTextArea = styled.textarea`
  width: 100%;
  padding: 12px 16px;
  background: #1f2937;
  border: 1px solid #374151;
  border-radius: 10px;
  color: #ffffff;
  font-size: 14px;
  resize: vertical;
  min-height: 100px;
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

export const FormError = styled.span`
  display: block;
  margin-top: 6px;
  font-size: 12px;
  color: #ef4444;
`;

export const FormRow = styled.div`
  display: grid;
  grid-template-columns: repeat(${({ $cols }) => $cols || 2}, 1fr);
  gap: 16px;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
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
`;

export const DetailGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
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
`;

// Maintenance History Table
export const HistoryTable = styled.div`
  border: 1px solid #1f2937;
  border-radius: 8px;
  overflow: hidden;
`;

export const HistoryRow = styled.div`
  display: grid;
  grid-template-columns: 100px 100px 1fr 120px;
  gap: 12px;
  padding: 12px 16px;
  background: ${({ $header }) => ($header ? "#1f2937" : "transparent")};
  border-bottom: 1px solid #1f2937;

  &:last-child {
    border-bottom: none;
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 8px;
  }
`;

export const HistoryCell = styled.span`
  font-size: ${({ $header }) => ($header ? "12px" : "14px")};
  font-weight: ${({ $header }) => ($header ? "600" : "400")};
  color: ${({ $header }) => ($header ? "#9ca3af" : "#e5e7eb")};
  text-transform: ${({ $header }) => ($header ? "uppercase" : "none")};
  letter-spacing: ${({ $header }) => ($header ? "0.5px" : "0")};
`;

// ============================================
// ACCORDION COMPONENTS (for Grouped Maintenance View)
// Enhanced UI with glassmorphism and better visual hierarchy
// ============================================

const accordionSlideDown = keyframes`
  from {
    height: 0;
    opacity: 0;
  }
  to {
    height: var(--radix-accordion-content-height);
    opacity: 1;
  }
`;

const accordionSlideUp = keyframes`
  from {
    height: var(--radix-accordion-content-height);
    opacity: 1;
  }
  to {
    height: 0;
    opacity: 0;
  }
`;

const glowPulse = keyframes`
  0%, 100% {
    box-shadow: 0 0 5px rgba(59, 130, 246, 0.3);
  }
  50% {
    box-shadow: 0 0 20px rgba(59, 130, 246, 0.5), 0 0 30px rgba(59, 130, 246, 0.3);
  }
`;

// Root wrapper for accordion
export const AccordionRoot = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
`;

// Each accordion item (instrument group)
export const AccordionItem = styled.div`
background: var(--background);
  border: 1px solid rgba(59, 130, 246, 0.15);
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  min-width: 0;

  /* Subtle top highlight */
  &::before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 1px;
    background: linear-gradient(90deg, transparent 0%, rgba(59, 130, 246, 0.3) 50%, transparent 100%);
  }

  &[data-state="open"] {
    border-color: rgba(59, 130, 246, 0.5);
    box-shadow: 
      0 0 0 1px rgba(59, 130, 246, 0.2),
      0 8px 32px rgba(0, 0, 0, 0.4),
      inset 0 1px 0 rgba(255, 255, 255, 0.05);
    transform: translateY(-2px);
  }

  &:hover:not([data-state="open"]) {
    border-color: rgba(59, 130, 246, 0.3);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    transform: translateY(-1px);
  }
`;

// Trigger button (header - always visible)
export const AccordionTrigger = styled.button`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 20px 24px;
  background: transparent;
  border: none;
  cursor: pointer;
  text-align: left;
  transition: all 0.3s ease;
  gap: 16px;

  &:hover {
    background: linear-gradient(90deg, rgba(59, 130, 246, 0.08) 0%, transparent 100%);
  }

  &:focus {
    outline: none;
  }

  &[data-state="open"] {
background: var(--background);
    border-bottom: 1px solid rgba(59, 130, 246, 0.2);
  }
`;

// Content area (expandable)
export const AccordionContent = styled.div`
  overflow: hidden;
  
  &[data-state="open"] {
    animation: ${accordionSlideDown} 0.35s cubic-bezier(0.4, 0, 0.2, 1);
  }

  &[data-state="closed"] {
    animation: ${accordionSlideUp} 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  }
`;

export const AccordionContentInner = styled.div`
  padding: 20px 24px;
  background: var(--background);

  width: 100%;
  max-width: 100%;
  overflow-x: auto;   // 🔥 nếu quá dài thì scroll
`;

// Chevron icon that rotates
export const ChevronIcon = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
background: var(--background);
color: hsl(var(--foreground));
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  flex-shrink: 0;

  [data-state="open"] > & {
    transform: rotate(180deg);
    color: #3b82f6;
    background: rgba(59, 130, 246, 0.2);
  }
`;

// Instrument info section in header
export const InstrumentInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
  min-width: 0;
`;

export const InstrumentIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  background: linear-gradient(135deg, #1e3a5f 0%, #0f2744 100%);
  border-radius: 12px;
  color: #3b82f6;
  flex-shrink: 0;
  box-shadow: 
    0 4px 12px rgba(59, 130, 246, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;

  [data-state="open"] & {
    animation: ${glowPulse} 2s ease-in-out infinite;
  }
`;

export const InstrumentDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
`;

export const InstrumentName = styled.span`
  font-size: 17px;
  font-weight: 600;
color: hsl(var(--foreground));
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  letter-spacing: -0.01em;
`;

export const InstrumentType = styled.span`
  font-size: 13px;
color: hsl(var(--foreground));
  display: flex;
  align-items: center;
  gap: 6px;
`;

// Status pills container
export const StatusPills = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;

  @media (max-width: 640px) {
    display: none;
  }
`;

export const StatusPill = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 600;
  border-radius: 20px;
  transition: all 0.2s ease;
  background: ${({ $status }) => {
    switch ($status) {
      case "Completed":
        return "linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(16, 185, 129, 0.1) 100%)";
      case "In Progress":
        return "linear-gradient(135deg, rgba(245, 158, 11, 0.2) 0%, rgba(245, 158, 11, 0.1) 100%)";
      case "Scheduled":
        return "linear-gradient(135deg, rgba(59, 130, 246, 0.2) 0%, rgba(59, 130, 246, 0.1) 100%)";
      case "Cancelled":
        return "linear-gradient(135deg, rgba(239, 68, 68, 0.2) 0%, rgba(239, 68, 68, 0.1) 100%)";
      default:
        return "linear-gradient(135deg, rgba(107, 114, 128, 0.2) 0%, rgba(107, 114, 128, 0.1) 100%)";
    }
  }};
  color: ${({ $status }) => {
    switch ($status) {
      case "Completed":
        return "#34d399";
      case "In Progress":
        return "#fbbf24";
      case "Scheduled":
        return "#60a5fa";
      case "Cancelled":
        return "#f87171";
      default:
        return "#9ca3af";
    }
  }};
  border: 1px solid ${({ $status }) => {
    switch ($status) {
      case "Completed":
        return "rgba(16, 185, 129, 0.3)";
      case "In Progress":
        return "rgba(245, 158, 11, 0.3)";
      case "Scheduled":
        return "rgba(59, 130, 246, 0.3)";
      case "Cancelled":
        return "rgba(239, 68, 68, 0.3)";
      default:
        return "rgba(107, 114, 128, 0.3)";
    }
  }};
`;

// Status pills wrapper - takes remaining space between InstrumentInfo and SummaryStats
export const StatusPillsWrapper = styled.div`
  flex: 1;
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding-right: 16px;
  min-width: 0;

  @media (max-width: 1024px) {
    justify-content: center;
  }
`;

// Mini table inside accordion content
export const MiniTable = styled.table`
  width: 100%;
  max-width: 100%;     // 🔥
  table-layout: fixed; // 🔥 giống table ngoài
  border-collapse: separate;
  border-spacing: 0;

  font-size: 13px;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid rgba(59, 130, 246, 0.15);
`;

export const MiniTableHead = styled.thead`
  background: #1b70e8;

  th {
    padding: 14px 16px;
    font-size: 11px;

    word-break: break-word;   // 🔥
    white-space: normal;      // 🔥
  }
`;

export const MiniTableBody = styled.tbody`
  tr {
    border-bottom: 1px solid rgba(31, 41, 55, 0.8);
  }

  td {
    padding: 14px 16px;
    color: hsl(var(--foreground));
    font-size: 13px;

    word-break: break-word;   // 🔥 xuống dòng
    white-space: normal;      // 🔥
  }
`;

// Expand All / Collapse All button container
export const AccordionControls = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-bottom: 20px;
  padding: 12px 16px;
background: var(--background);
  border-radius: 12px;
  border: 1px solid rgba(31, 41, 55, 0.5);

  /* Style buttons inside - override Tailwind light mode defaults */
  button {
color: hsl(var(--foreground));
    border: 1px solid rgba(75, 85, 99, 0.5);
    border-radius: 8px;
    transition: all 0.2s ease;

    &:hover {
color: hsl(var(--foreground));
      background: rgba(59, 130, 246, 0.15);
      border-color: rgba(59, 130, 246, 0.5);
    }

    svg {
      color: inherit;
    }
  }
`;

// ============================================
// FILTERS CARD - Wrapper for filters + actions
// ============================================

// Wrapper card containing all filter sections
export const FiltersCardWrapper = styled.div`
  display: flex;
  flex-direction: column;
background: var(--background);
  border: 1px solid #1f2937;
  border-radius: 16px;
  margin-bottom: 24px;
  overflow: hidden;
`;

// Filter row inside FiltersCardWrapper (no margin, no border, no bg)
export const FilterRow = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  padding: 16px 20px;

  /* Add separator between rows */
  &:not(:first-child) {
    padding-top: 12px;
    border-top: 1px solid rgba(31, 41, 55, 0.5);
  }

  @media (max-width: 640px) {
    flex-direction: column;
    gap: 16px;
    padding: 12px 16px;
  }
`;

// Action bar at bottom of FiltersCardWrapper
export const FiltersCardActions = styled.div`
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12px;
  padding: 12px 20px;
  border-top: 1px solid rgba(59, 130, 246, 0.15);
background: var(--background);

  /* Style buttons inside */
  button {
color: hsl(var(--foreground));
    border: 1px solid rgba(75, 85, 99, 0.5);
    border-radius: 8px;
    transition: all 0.2s ease;
    font-size: 13px;

    &:hover {
color: hsl(var(--foreground));
      background: rgba(59, 130, 246, 0.15);
      border-color: rgba(59, 130, 246, 0.5);
    }

    svg {
      color: inherit;
    }
  }

  @media (max-width: 640px) {
    padding: 12px 16px;
    flex-wrap: wrap;
    justify-content: center;
  }
`;
