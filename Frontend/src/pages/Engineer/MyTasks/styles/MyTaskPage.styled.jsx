import styled, { keyframes } from "styled-components";

// ============================================
// MY TASKS PAGE STYLED COMPONENTS
// Theme: Dark Industrial (Oil & Gas)
// ============================================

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

// Page Container
export const PageContainer = styled.div`
  padding: 24px;
  min-height: 100%;
  background: var(--background);

  @media (max-width: 640px) {
    padding: 16px;
  }
`;

// Stats section
export const StatsWrapper = styled.div`
  margin-bottom: 24px;
  animation: ${slideDown} 0.4s ease-out both;
`;

// ============================================
// FILTER / TAB BAR
// ============================================

export const FilterBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 24px;
  animation: ${slideDown} 0.35s ease-out both;
`;

export const TabGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
`;

export const TabButton = styled.button`
  padding: 8px 18px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.2s ease;

  background: ${({ $active }) =>
    $active ? "#f59e0b" : "transparent"};
  color: ${({ $active }) => ($active ? "#0f172a" : "#9ca3af")};
  border-color: ${({ $active }) =>
    $active ? "#f59e0b" : "#374151"};

  &:hover {
    border-color: ${({ $active }) => ($active ? "#f59e0b" : "#4b5563")};
    color: ${({ $active }) => ($active ? "#0f172a" : "#e5e7eb")};
  }
`;

export const MoreFiltersButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 500;
  border: 1px solid #374151;
  background: transparent;
  color: #9ca3af;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: #4b5563;
    color: #e5e7eb;
    background: rgba(255,255,255,0.04);
  }

  svg {
    width: 15px;
    height: 15px;
  }
`;

// Extended filter panel (always visible, Instrument-style)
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

// ============================================
// TASK CARD GRID
// ============================================

export const TaskGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;

  @media (max-width: 1024px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
  }
`;

// ============================================
// EMPTY / LOADING STATES
// ============================================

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
  min-height: 300px;
  position: relative;
`;
