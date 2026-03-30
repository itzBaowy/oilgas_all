import styled, { keyframes, css } from "styled-components";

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

export const SimulatorContainer = styled.div`
  padding: 24px;
  min-height: 100vh;
  max-width: 100vw;
  overflow-x: hidden;
  background: var(--background);
  box-sizing: border-box;

  @media (max-width: 640px) {
    padding: 16px;
  }
`;

export const SimulatorGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
  max-width: 100%;

  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
`;

export const Panel = styled.div`
  background: var(--background);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 24px;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  animation: ${fadeInUp} 0.5s ease-out;
  animation-delay: ${({ $delay }) => $delay || 0}s;
  max-width: 100%;
  overflow-x: auto;
  box-sizing: border-box;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(59, 130, 246, 0.15);
  }

  ${(props) =>
    props.$fullWidth &&
    css`
      grid-column: 1 / -1;
    `}
`;

export const PanelTitle = styled.h2`
  margin: 0 0 20px 0;
  font-size: 20px;
  font-weight: 600;
  color: #3b82f6;
  border-bottom: 2px solid rgba(59, 130, 246, 0.3);
  padding-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const PanelSubtitle = styled.h3`
  margin: 20px 0 15px 0;
  font-size: 16px;
  font-weight: 500;
  color: #60a5fa;
`;
