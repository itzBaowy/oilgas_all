import styled, { keyframes, css } from "styled-components";

const funnyBounce = keyframes`
  0%, 100% { transform: translateY(0); }
  40% { transform: translateY(-10px) rotate(-10deg); }
  70% { transform: translateY(-5px) rotate(10deg); }
`;

const gradientFlow = keyframes`
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
`;

export const Title = styled.h1`
  font-size: 28px;
  font-weight: 600;
  color: hsl(var(--foreground));
  margin: 0;

  .highlight-wrapper {
    margin-left: 8px;
    display: inline-block;
  }

  .bouncing-letter {
    display: inline-block;
    color: #3b82f6; 
    transition: color 0.3s ease;
  }

  ${(props) =>
    !props.$isDashboard &&
    css`
      &:hover .bouncing-letter {
        animation: 
          ${funnyBounce} 0.5s ease infinite, 
          ${gradientFlow} 2s linear infinite; 

        background-image: linear-gradient(
          to right,
          #3b82f6 0%, 
          #8b5cf6 25%,
          #ec4899 50%, 
          #f59e0b 75%, 
          #3b82f6 100% 
        );
        
        background-size: 200% auto; 
        -webkit-background-clip: text; 
        background-clip: text; 
        color: transparent;
        
        -webkit-text-fill-color: transparent;
      }
    `}
`;

export const HeaderContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  gap: 24px;
  flex-wrap: wrap;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

export const TitleSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;


export const Subtitle = styled.p`
  font-size: 14px;
  color: #9ca3af;
  margin: 0;
`;

export const ActionsSection = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
`;
