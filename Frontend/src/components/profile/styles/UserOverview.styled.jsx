import styled from "styled-components";

export const ProfileContainer = styled.div`
  min-height: 100vh;
background: var(--background);
  font-family: "Lexend", sans-serif;
color: hsl(var(--foreground));
`;

export const ProfileWrapper = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
`;

export const ProfileContent = styled.div`
background: var(--background);
  border: 1.5px solid #1f2937;
  border-radius: 16px;
  padding: 32px;
`;

export const ProfileHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 24px;
  margin-bottom: 32px;
  padding-bottom: 30px;
  border-bottom: 1.5px solid #1f2937;

  @media (max-width: 768px) {
    flex-direction: column;
    text-align: center;
  }
`;

export const AvatarWrapper = styled.div`
  position: relative;
`;

export const Avatar = styled.div`
  border-radius: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
  font-weight: 600;
  color: hsl(var(--foreground));
  box-shadow: 0 8px 24px rgba(249, 115, 22, 0.3);
`;

export const UserInfo = styled.div`
  flex: 1;
`;

export const EditButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: rgba(249, 115, 22, 0.1);
  border: 1px solid rgba(249, 115, 22, 0.3);
  border-radius: 8px;
  color: #f97316;
  font-family: "Lexend", sans-serif;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(249, 115, 22, 0.2);
    border-color: #f97316;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
  }

  svg {
    width: 16px;
    height: 16px;
  }
`;

export const UserName = styled.h1`
  font-size: 32px;
  font-weight: 700;
  margin: 0 0 8px 0;
color: hsl(var(--foreground));
`;

export const UserMeta = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  color: #9ca3af;
  font-size: 14px;
  margin-top: 8px;

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 8px;
  }
`;

export const MetaItem = styled.span`
  display: flex;
  align-items: center;
  gap: 6px;
`;

export const InfoGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  margin-bottom: 32px;
  padding-bottom: 30px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

export const InfoCard = styled.div`
background: var(--background);
  border: 1.5px solid #1f2937;
  border-radius: 12px;
  padding: 24px;
  transition: all 0.3s ease;

  &:hover {
    border-color: rgba(249, 115, 22, 0.3);
    background: rgba(255, 255, 255, 0.05);
  }
`;

export const InfoLabel = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
color: hsl(var(--foreground));
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
  margin-bottom: 12px;
  letter-spacing: 0.5px;

  svg {
    width: 16px;
    height: 16px;
    color: #f97316;
  }
`;

export const InfoValue = styled.div`
color: hsl(var(--foreground));
  font-size: 16px;
  font-weight: 500;
`;

export const LastLoginInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: #9ca3af;
  font-size: 14px;
  margin-top: 8px;

  svg {
    width: 16px;
    height: 16px;
  }
`;

export const PermissionTags = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

export const PermissionTag = styled.span`
  padding: 6px 12px;
  background: ${props => props.$isAdmin
    ? 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)'
    : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'};
  border: 1px solid ${props => props.$isAdmin
    ? 'rgba(251, 191, 36, 0.3)'
    : 'rgba(59, 130, 246, 0.3)'};
  border-radius: 20px;
  color: #fff;
  font-size: 12px;
  font-weight: 500;
  cursor: ${props => props.$clickable ? 'pointer' : 'default'};
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 6px;

  ${props => props.$clickable && `
    &:hover {
      background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
    }
  `}
`;
