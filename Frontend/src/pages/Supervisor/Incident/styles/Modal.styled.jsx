/**
 * MODAL STYLED COMPONENTS - INCIDENT MODULE
 * 
 * Shared styles for all Modal components in Incident module
 * - IncidentDetailModal
 * - IncidentResponseModal
 */

import styled from "styled-components";

// ============================================
// MODAL BASE COMPONENTS
// ============================================

export const Overlay = styled.div`
  position: fixed;
  inset: 0;
background: var(--background);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
`;

export const ModalContainer = styled.div`
background: var(--background);
  border-radius: 12px;
  width: 100%;
  max-width: ${(props) => props.$maxWidth || "560px"};
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
`;

export const ModalHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid #334155;
`;

export const ModalTitle = styled.h2`
  font-size: 18px;
  font-weight: 600;
  color: #f1f5f9;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
`;

export const CloseButton = styled.button`
  background: transparent;
  border: none;
  color: #94a3b8;
  cursor: pointer;
  padding: 4px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;

  &:hover {
    background: #334155;
    color: #f1f5f9;
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
`;

export const ModalBody = styled.div`
  padding: 24px;
`;

export const ModalFooter = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid #334155;
`;

// ============================================
// INFO DISPLAY COMPONENTS
// ============================================

export const InfoCard = styled.div`
  background: #0f172a;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: ${(props) => props.$mb || "0"};
`;

export const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
`;

export const InfoItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const InfoRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;

  &:not(:last-child) {
    border-bottom: 1px solid #1e293b;
  }
`;

export const InfoLabel = styled.span`
  font-size: ${(props) => props.$size || "13px"};
  color: ${(props) => props.$color || "#94a3b8"};
`;

export const InfoValue = styled.span`
  font-size: ${(props) => props.$size || "13px"};
  color: #f1f5f9;
  font-weight: 500;
`;

export const Description = styled.p`
  font-size: 14px;
  color: #e2e8f0;
  line-height: 1.6;
  margin: 0;
`;

// ============================================
// SECTION COMPONENTS
// ============================================

export const Section = styled.div`
  margin-bottom: 24px;

  &:last-child {
    margin-bottom: 0;
  }
`;

export const SectionTitle = styled.h3`
  font-size: 14px;
  font-weight: 600;
  color: #94a3b8;
  margin: 0 0 12px 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;

// ============================================
// FORM COMPONENTS
// ============================================

export const FormGroup = styled.div`
  margin-bottom: 20px;
`;

export const Label = styled.label`
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #e2e8f0;
  margin-bottom: 8px;
`;

export const TextArea = styled.textarea`
  width: 100%;
  min-height: 120px;
  padding: 12px;
  background: #0f172a;
  border: 1px solid ${(props) => (props.$error ? "#ef4444" : "#334155")};
  border-radius: 8px;
  color: #f1f5f9;
  font-size: 14px;
  resize: vertical;
  transition: border-color 0.2s;

  &:focus {
    outline: none;
    border-color: ${(props) => (props.$error ? "#ef4444" : "#3b82f6")};
  }

  &::placeholder {
    color: #64748b;
  }
`;

export const Select = styled.select`
  width: 100%;
  padding: 12px;
  background: #0f172a;
  border: 1px solid ${(props) => (props.$error ? "#ef4444" : "#334155")};
  border-radius: 8px;
  color: #f1f5f9;
  font-size: 14px;
  cursor: pointer;
  transition: border-color 0.2s;

  &:focus {
    outline: none;
    border-color: ${(props) => (props.$error ? "#ef4444" : "#3b82f6")};
  }

  option {
    background: #1e293b;
    color: #f1f5f9;
  }
`;

export const ErrorText = styled.span`
  display: block;
  font-size: 12px;
  color: #ef4444;
  margin-top: 6px;
`;

export const CharCount = styled.span`
  display: block;
  font-size: 12px;
  color: #64748b;
  text-align: right;
  margin-top: 4px;
`;

// ============================================
// TIMELINE COMPONENTS
// ============================================

export const Timeline = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export const TimelineItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px;
  background: #0f172a;
  border-radius: 8px;
`;

export const TimelineIcon = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: ${(props) => props.$color || "#334155"};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  svg {
    color: white;
    width: 16px;
    height: 16px;
  }
`;

export const TimelineContent = styled.div`
  flex: 1;
`;

export const TimelineTitle = styled.div`
  font-size: 14px;
  font-weight: 500;
  color: #f1f5f9;
`;

export const TimelineSubtitle = styled.div`
  font-size: 12px;
  color: #64748b;
  margin-top: 2px;
`;

// ============================================
// SPECIAL COMPONENTS
// ============================================

export const ActionTakenBox = styled.div`
  background: #0f172a;
  border-radius: 8px;
  padding: 16px;
  border-left: 4px solid #10b981;
`;
