import styled, { keyframes } from "styled-components";

// ============================================
// TASK DETAILS MODAL — STYLED COMPONENTS
// Side-panel drawer style (right side)
// ============================================

const slideInRight = keyframes`
  from {
    opacity: 0;
    transform: translateX(40px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
`;

// Backdrop overlay
export const Backdrop = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.55);
  z-index: 1000;
  display: flex;
  justify-content: flex-end;
`;

// Side panel drawer
export const DrawerPanel = styled.div`
  width: 400px;
  max-width: 100vw;
  height: 100%;
  background: #0d1117;
  border-left: 1px solid #1f2937;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  animation: ${slideInRight} 0.28s ease-out both;

  @media (max-width: 480px) {
    width: 100vw;
  }
`;

// ============================================
// DRAWER HEADER
// ============================================

export const DrawerHeader = styled.div`
  padding: 20px 20px 16px;
  border-bottom: 1px solid #1f2937;
  flex-shrink: 0;
`;

export const DrawerTitleRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
`;

export const DrawerTitle = styled.h2`
  font-size: 20px;
  font-weight: 700;
  color: #f1f5f9;
  margin: 0;
  line-height: 1.3;
  flex: 1;
`;

export const CloseButton = styled.button`
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid #374151;
  background: transparent;
  color: #9ca3af;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;

  &:hover {
    border-color: #ef4444;
    color: #ef4444;
    background: rgba(239, 68, 68, 0.1);
  }

  svg {
    width: 16px;
    height: 16px;
  }
`;

export const DrawerBadgeRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
`;

export const SettingsButton = styled.button`
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid #374151;
  background: transparent;
  color: #9ca3af;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: #4b5563;
    color: #e5e7eb;
  }

  svg {
    width: 15px;
    height: 15px;
  }
`;

// ============================================
// DRAWER BODY (scrollable)
// ============================================

export const DrawerBody = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;

  &::-webkit-scrollbar {
    width: 5px;
  }
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  &::-webkit-scrollbar-thumb {
    background: #374151;
    border-radius: 4px;
  }
`;

// ============================================
// INFO CARD (Equipment Affected / Description)
// ============================================

export const InfoCard = styled.div`
  background: #111827;
  border: 1px solid #1f2937;
  border-radius: 12px;
  padding: 14px 16px;
`;

export const InfoLabel = styled.span`
  font-size: 11px;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  display: block;
  margin-bottom: 4px;
`;

export const InfoValue = styled.span`
  font-size: 14px;
  font-weight: 600;
  color: #e5e7eb;
  display: block;
`;

export const InfoDescription = styled.p`
  font-size: 13px;
  color: #9ca3af;
  margin: 8px 0 0;
  line-height: 1.6;
`;

// ============================================
// SECTION HEADER
// ============================================

export const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 700;
  color: #f59e0b;
  margin-bottom: 10px;

  svg {
    width: 16px;
    height: 16px;
  }
`;

// ============================================
// ROOT CAUSE ANALYSIS
// ============================================

export const RootCauseSection = styled.div``;

export const TextInput = styled.input`
  width: 100%;
  padding: 10px 14px;
  background: #111827;
  border: 1px solid #374151;
  border-radius: 8px;
  color: #e5e7eb;
  font-size: 13px;
  transition: all 0.25s ease;
  margin-top: 8px;
  box-sizing: border-box;

  &:hover {
    border-color: #4b5563;
  }

  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
  }

  &::placeholder {
    color: #4b5563;
  }
`;

// ============================================
// EQUIPMENT & PARTS SECTION
// ============================================

export const EquipmentSection = styled.div``;

export const EquipmentCard = styled.div`
  background: #111827;
  border: 1px solid #1f2937;
  border-radius: 12px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 10px;
`;

export const EquipmentFieldLabel = styled.label`
  font-size: 11px;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  display: block;
  margin-bottom: 6px;
`;

export const QuantityRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  justify-content: flex-end;
`;

export const QuantityButton = styled.button`
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: 1px solid #374151;
  background: transparent;
  color: #9ca3af;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    border-color: #3b82f6;
    color: #60a5fa;
    background: rgba(59, 130, 246, 0.1);
  }
`;

export const QuantityDisplay = styled.span`
  font-size: 15px;
  font-weight: 700;
  color: #e5e7eb;
  min-width: 28px;
  text-align: center;
`;

export const StockInfo = styled.p`
  font-size: 11px;
  color: #6b7280;
  margin: 0;
  font-style: italic;
`;

export const AddEquipmentButton = styled.button`
  width: 100%;
  padding: 10px;
  border-radius: 10px;
  border: 1px dashed #374151;
  background: transparent;
  color: #6b7280;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;

  &:hover {
    border-color: #3b82f6;
    color: #60a5fa;
    background: rgba(59, 130, 246, 0.06);
  }

  svg {
    width: 15px;
    height: 15px;
  }
`;

// ============================================
// REPAIR NOTES
// ============================================

export const RepairNotesSection = styled.div``;

export const Textarea = styled.textarea`
  width: 100%;
  min-height: 100px;
  padding: 12px 14px;
  background: #111827;
  border: 1px solid #374151;
  border-radius: 8px;
  color: #e5e7eb;
  font-size: 13px;
  resize: vertical;
  transition: all 0.25s ease;
  box-sizing: border-box;
  font-family: inherit;
  line-height: 1.5;

  &:hover {
    border-color: #4b5563;
  }

  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
  }

  &::placeholder {
    color: #4b5563;
  }
`;

// ============================================
// DRAWER FOOTER
// ============================================

export const DrawerFooter = styled.div`
  padding: 16px 20px;
  border-top: 1px solid #1f2937;
  display: flex;
  gap: 12px;
  flex-shrink: 0;
`;

export const CancelButton = styled.button`
  flex: 1;
  padding: 12px;
  border-radius: 10px;
  border: 1px solid #374151;
  background: transparent;
  color: #9ca3af;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: #4b5563;
    color: #e5e7eb;
  }
`;

export const StartRepairButton = styled.button`
  flex: 2;
  padding: 12px;
  border-radius: 10px;
  border: none;
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  color: #0f172a;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  &:hover {
    background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
    box-shadow: 0 4px 20px rgba(245, 158, 11, 0.3);
  }

  &:active {
    transform: scale(0.98);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  svg {
    width: 16px;
    height: 16px;
  }
`;
