import styled from "styled-components";

export const Container = styled.div`
  padding: 24px;
  min-height: 100%;
background: var(--background);
color: "hsl(var(--foreground))"
`;

export const Header = styled.div`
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

export const HeaderLeft = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const Title = styled.h1`
  font-size: 28px;
  font-weight: 600;
color: "hsl(var(--foreground))"
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;

  span {
    color: #8b5cf6;
  }

  svg {
    color: #8b5cf6;
  }
`;

export const Subtitle = styled.p`
  font-size: 14px;
  color: #9ca3af;
  margin: 4px 0 0 0;
`;

export const HeaderActions = styled.div`
  display: flex;
  gap: 12px;
  align-items: center;

  @media (max-width: 768px) {
    width: 100%;
    
    button {
      flex: 1;
    }
  }
`;
