import styled, { keyframes } from "styled-components";

// ============================================
// ANIMATIONS
// ============================================
const spin = keyframes`
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
`;

const fadeIn = keyframes`
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
`;

// ============================================
// 3D MODEL VIEWER STYLED COMPONENTS
// Theme: Dark Industrial (Oil & Gas)
// ============================================

// Main Container
export const ViewerContainer = styled.div`
  height: calc(100vh - 70px);
  width: 100%;
  display: grid;
  grid-template-columns: 1fr 420px;
  overflow: hidden;
  background: #0a0e1a;
  box-sizing: border-box;

  * {
    box-sizing: border-box;
  }

  @media (max-width: 1024px) {
    grid-template-columns: 1fr 350px;
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

// Left Pane - 3D Viewer
export const LeftPane = styled.div`
  position: relative;
  height: 100vh;
  width: 100%;
  overflow: hidden;
`;

// Right Pane - Info Panel
export const RightPane = styled.div`
  background: #111827;
  border-left: 2px solid #1f2937;
  height: 100vh;
  width: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  display: flex;
  flex-direction: column;

  @media (max-width: 768px) {
    display: none;
  }

  /* Custom Scrollbar */
  &::-webkit-scrollbar {
    width: 8px;
  }

  &::-webkit-scrollbar-track {
    background: #0a0e1a;
  }

  &::-webkit-scrollbar-thumb {
    background: #374151;
    border-radius: 4px;

    &:hover {
      background: #4b5563;
    }
  }
`;

// Header
export const Header = styled.div`
  position: absolute;
  top: 20px;
  left: 20px;
  right: 20px;
  z-index: 1000;
  display: flex;
  justify-content: space-between;
  align-items: center;
  pointer-events: none;
  gap: 12px;
  max-width: calc(100% - 40px);

  @media (max-width: 768px) {
    flex-wrap: wrap;
    gap: 8px;
  }
`;

export const BackButtonWrapper = styled.div`
  pointer-events: auto;
`;

export const TitleCard = styled.div`
  background-color: rgba(30, 41, 59, 0.9);
  backdrop-filter: blur(10px);
  padding: 12px 20px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(59, 130, 246, 0.3);
  max-width: 500px;
  min-width: 0;
  flex: 1;
  overflow: hidden;

  @media (max-width: 1024px) {
    max-width: 400px;
  }

  @media (max-width: 768px) {
    max-width: 300px;
  }
`;

export const Title = styled.h1`
  margin: 0;
  font-size: 18px;
  color: #3b82f6;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  @media (max-width: 1024px) {
    font-size: 16px;
  }
`;

export const Subtitle = styled.p`
  margin: 4px 0 0 0;
  font-size: 12px;
  color: #94a3b8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

export const Spacer = styled.div`
  width: 150px;

  @media (max-width: 1024px) {
    width: 80px;
  }

  @media (max-width: 768px) {
    display: none;
  }
`;

// Loading Overlay
export const LoadingOverlay = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 500;
  pointer-events: none;
`;

export const LoadingCard = styled.div`
  background-color: rgba(30, 41, 59, 0.95);
  backdrop-filter: blur(10px);
  padding: 30px 40px;
  border-radius: 15px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.5);
  border: 2px solid rgba(59, 130, 246, 0.3);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
`;

export const LoadingSpinner = styled.div`
  width: 40px;
  height: 40px;
  border: 3px solid rgba(59, 130, 246, 0.3);
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: ${spin} 1s linear infinite;
`;

export const LoadingText = styled.p`
  margin: 0;
  color: white;
  font-size: 16px;
  font-weight: 500;
`;

// Mesh Info Panel
export const MeshInfoContainer = styled.div`
  padding: 24px;
  animation: ${fadeIn} 0.2s ease-out;
  width: 100%;
  max-width: 100%;
  overflow-x: hidden;
`;

export const PanelHeader = styled.div`
  padding: 20px 24px;
  background: #1f2937;
  border-bottom: 2px solid #374151;
  position: sticky;
  top: 0;
  z-index: 10;
  backdrop-filter: blur(10px);
  width: 100%;
  max-width: 100%;
`;

export const PanelTitle = styled.h2`
  margin: 0;
  font-size: 20px;
  color: #3b82f6;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const Section = styled.div`
  margin-bottom: 24px;

  &:last-child {
    margin-bottom: 0;
  }
`;

export const SectionTitle = styled.h3`
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #3b82f6;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const InstrumentCard = styled.div`
  background: #1f2937;
  border: 1px solid #374151;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 12px;

  &:last-child {
    margin-bottom: 0;
  }
`;

export const InstrumentName = styled.div`
  font-size: 16px;
  font-weight: 600;
  color: #e2e8f0;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #374151;
  word-wrap: break-word;
  overflow-wrap: break-word;
`;

export const InstrumentDetail = styled.div`
  font-size: 13px;
  color: #94a3b8;
  margin-bottom: 8px;
  line-height: 1.5;
  display: flex;
  align-items: center;
  gap: 8px;
  word-wrap: break-word;

  &:last-child {
    margin-bottom: 0;
  }

  strong {
    color: #cbd5e1;
    font-weight: 600;
    min-width: 90px;
    flex-shrink: 0;
  }

  span {
    word-wrap: break-word;
    overflow-wrap: break-word;
  }
`;

export const StatusBadge = styled.span`
  display: inline-block;
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  
  ${props => {
    switch(props.$status?.toLowerCase()) {
      case 'operational':
      case 'active':
        return `
          background: rgba(34, 197, 94, 0.15);
          color: #22c55e;
          border: 1px solid rgba(34, 197, 94, 0.3);
        `;
      case 'maintenance':
      case 'under maintenance':
        return `
          background: rgba(251, 191, 36, 0.15);
          color: #fbbf24;
          border: 1px solid rgba(251, 191, 36, 0.3);
        `;
      case 'decommissioned':
      case 'inactive':
        return `
          background: rgba(239, 68, 68, 0.15);
          color: #ef4444;
          border: 1px solid rgba(239, 68, 68, 0.3);
        `;
      default:
        return `
          background: rgba(59, 130, 246, 0.15);
          color: #3b82f6;
          border: 1px solid rgba(59, 130, 246, 0.3);
        `;
    }
  }}
`;

export const EmptyState = styled.div`
  padding: 40px 20px;
  text-align: center;
  color: #6b7280;
`;

export const EmptyStateIcon = styled.div`
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
`;

export const EmptyStateText = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
`;

export const InfoRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 10px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  gap: 12px;

  &:last-child {
    border-bottom: none;
  }
`;

export const InfoLabel = styled.span`
  color: #94a3b8;
  font-size: 13px;
  flex-shrink: 0;
`;

export const InfoValue = styled.span`
  font-weight: 600;
  font-size: 13px;
  color: #e2e8f0;
  text-align: right;
  word-break: break-word;
`;

export const TipBox = styled.div`
  margin-top: 16px;
  padding: 12px 16px;
  background-color: rgba(59, 130, 246, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(59, 130, 246, 0.2);
  font-size: 12px;
  color: #94a3b8;
  line-height: 1.5;

  strong {
    font-weight: 600;
    color: #3b82f6;
  }
`;
