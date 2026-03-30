import styled from "styled-components";

// ============================================
// LAYOUT
// ============================================
export const Container = styled.div`
  padding: 24px;
  min-height: 100vh;
  background: var(--background);
`;

export const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 16px;
`;

export const TitleSection = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

export const Title = styled.h1`
  font-size: 24px;
  font-weight: 600;
  color: hsl(var(--foreground));
  margin: 0;
`;

export const Subtitle = styled.p`
  font-size: 14px;
  color: #94a3b8;
  margin: 4px 0 0 0;
`;

// ============================================
// ICON WRAPPERS
// ============================================
export const IconWrapper = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: ${(p) => p.$gradient || "linear-gradient(135deg, #3b82f6, #2563eb)"};
  display: flex;
  align-items: center;
  justify-content: center;
  svg { color: white; }
`;

export const AlertIcon = styled(IconWrapper)`
  width: ${(p) => p.$size || "48px"};
  height: ${(p) => p.$size || "48px"};
  border-radius: ${(p) => p.$radius || "12px"};
  background: linear-gradient(135deg, #ef4444, #dc2626);
  animation: ${(p) => (p.$pulse ? "pulse 2s ease-in-out infinite" : "none")};
  @keyframes pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50%       { opacity: 0.8; transform: scale(1.05); }
  }
`;

// ============================================
// TABLE — scroll ngang, KHÔNG dùng card mode
// ============================================
export const TableContainer = styled.div`
  background: var(--background);
  border-radius: 12px;
  /* scroll ngang khi viewport hẹp */
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
`;

export const Table = styled.table`
  /* min-width cố định — kích hoạt scroll ngang thay vì wrap */
  min-width: 900px;
  width: 100%;
  border-collapse: collapse;
`;

export const Thead = styled.thead`
  background: #0f172a;
`;

export const Th = styled.th`
  padding: 16px;
  text-align: left;
  font-size: 12px;
  font-weight: 600;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-bottom: 1px solid #334155;
  white-space: nowrap;
`;

export const Tbody = styled.tbody``;

export const Tr = styled.tr`
  &:hover { background: #334155; }
  &:not(:last-child) { border-bottom: 1px solid #334155; }
`;

export const Td = styled.td`
  padding: 16px;
  font-size: 14px;
  color: #e2e8f0;
  vertical-align: middle;
`;

// ============================================
// CELL COMPONENTS
// ============================================
export const InstrumentCell = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const InstrumentName = styled.span`
  font-weight: 500;
  color: #f1f5f9;
`;

export const InstrumentId = styled.span`
  font-size: 12px;
  color: #64748b;
`;

export const ActionCell = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
`;

// ============================================
// INFO DISPLAY
// ============================================
export const InfoRow   = styled.div`display: flex; justify-content: space-between; align-items: center;`;
export const InfoLabel = styled.span`font-size: 12px; color: #94a3b8;`;
export const InfoValue = styled.span`font-size: 14px; color: #f1f5f9; font-weight: 500;`;

// ============================================
// STATE COMPONENTS
// ============================================
export const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #64748b;
  svg { margin-bottom: 16px; opacity: 0.5; }
  h3  { color: #10b981; margin-bottom: 8px; }
`;

export const LoadingOverlay = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 60px;
  color: #64748b;
`;

export const AccessDenied = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  border-radius: 12px;
  color: #ef4444;
  svg { margin-bottom: 16px; }
  h3  { margin-bottom: 8px; }
  p   { color: #94a3b8; text-align: center; max-width: 400px; }
`;

// ============================================
// FILTER COMPONENTS
// ============================================
export const FiltersSection = styled.div`
  background: var(--background);
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #334155;
  margin-bottom: 24px;
`;

export const FiltersHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
`;

export const FiltersTitle = styled.h3`
  font-size: 14px;
  font-weight: 600;
  color: hsl(var(--foreground));
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const FiltersGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 16px;
`;

export const FilterGroup = styled.div`display: flex; flex-direction: column; gap: 6px;`;
export const FilterLabel = styled.label`font-size: 12px; font-weight: 500; color: #94a3b8;`;

export const FilterInput = styled.input`
  padding: 10px 12px;
  background: var(--background);
  border: 1px solid #334155;
  border-radius: 8px;
  color: hsl(var(--foreground));
  font-size: 14px;
  transition: border-color 0.2s;
  &:focus { outline: none; border-color: #3b82f6; }
  &::placeholder { color: #64748b; }
`;

export const FilterSelect = styled.select`
  padding: 10px 12px;
  background: var(--background);
  border: 1px solid #334155;
  border-radius: 8px;
  color: hsl(var(--foreground));
  font-size: 14px;
  cursor: pointer;
  &:focus { outline: none; border-color: #3b82f6; }
  option { background: var(--background); }
`;

export const FilterBar = styled.div`
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
  flex-wrap: wrap;
`;

export const FilterButton = styled.button`
  padding: 8px 16px;
  border-radius: 8px;
  border: 1px solid ${(p) => (p.$active ? "#3b82f6" : "#334155")};
  background: ${(p) => (p.$active ? "#1e40af" : "#1e293b")};
  color: ${(p) => (p.$active ? "#fff" : "#94a3b8")};
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 6px;
  &:hover { border-color: #3b82f6; color: #f1f5f9; }
`;

export const Badge = styled.span`
  background: ${(p) => (p.$active ? "rgba(255,255,255,0.2)" : "#334155")};
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 11px;
`;

export const ActionButtons = styled.div`display: flex; gap: 12px;`;