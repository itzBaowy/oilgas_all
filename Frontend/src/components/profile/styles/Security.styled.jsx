import styled from "styled-components";

export const SecurityContainer = styled.div`
  font-family: "Lexend", sans-serif;
  display: grid;
  grid-template-columns: 1.5fr 2fr;
  gap: 32px;
background: var(--background);

  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
`;

export const PasswordSection = styled.div`
background: var(--background);
  border: 1.5px solid #1f2937;
  border-radius: 12px;
  padding: 32px;
  display: flex;
  flex-direction: column;
`;

export const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
`;

export const SectionIcon = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: rgba(249, 115, 22, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #f97316;

  svg {
    width: 20px;
    height: 20px;
  }
`;

export const SectionTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
color: hsl(var(--foreground));
  margin: 0;
`;

export const PasswordForm = styled.form`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

export const InputGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const Label = styled.label`
  color: #9ca3af;
  font-size: 13px;
  font-weight: 500;
`;

export const ErrorText = styled.span`
  color: #ef4444;
  font-size: 12px;
  font-weight: 500;
  margin-top: 4px;
`;

export const InputWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`;

export const Input = styled.input`
  width: 100%;
  padding: 12px 40px 12px 16px;
background: var(--background);
  border: 1.5px solid #1f2937;
  border-radius: 8px;
color: hsl(var(--foreground));
  font-family: "Lexend", sans-serif;
  font-size: 14px;
  transition: all 0.3s ease;

  &:focus {
    outline: none;
    border-color: #f97316;
    background: rgba(255, 255, 255, 0.08);
  }

  &::placeholder {
    color: #6b7280;
  }
`;

export const EyeButton = styled.button`
  position: absolute;
  right: 12px;
  background: none;
  border: none;
  color: #9ca3af;
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 4px;
  transition: color 0.2s ease;

  &:hover {
    color: #f97316;
  }

  svg {
    width: 18px;
    height: 18px;
  }
`;

export const UpdateButton = styled.button`
  padding: 12px 24px;
  background: #f97316;
color: hsl(var(--foreground));
  border: none;
  border-radius: 8px;
  font-family: "Lexend", sans-serif;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-top: 8px;

  &:hover:not(:disabled) {
    background: #fb923c;
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(249, 115, 22, 0.3);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

export const LastChangeInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: #9ca3af;
  font-size: 13px;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);

  svg {
    width: 16px;
    height: 16px;
    color: #f97316;
  }
`;

export const ActivitySection = styled.div`
  background: rgba(255, 255, 255, 0.02);
  border: 1.5px solid #1f2937;
  border-radius: 12px;
  padding: 32px;
  display: flex;
  flex-direction: column;
  max-height: 600px;
`;

export const ActivityList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
  flex: 1;
  padding-right: 8px;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.05);
    border-radius: 4px;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(249, 115, 22, 0.3);
    border-radius: 4px;

    &:hover {
      background: rgba(249, 115, 22, 0.5);
    }
  }
`;

export const ActivityItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  background: rgba(255, 255, 255, 0.03);
  border: 1.5px solid #1f2937;
  border-radius: 8px;
  transition: all 0.3s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.05);
    border-color: rgba(249, 115, 22, 0.2);
  }
`;

export const ActivityInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

export const ActivityIcon = styled.div`
  width: 36px;
  height: 36px;
  border-radius: 8px;
  background: rgba(16, 185, 129, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #10b981;

  svg {
    width: 18px;
    height: 18px;
  }
`;

export const ActivityDetails = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

export const ActivityLocation = styled.div`
  display: flex;
  align-items: center;
color: hsl(var(--foreground));
  font-size: 14px;
  font-weight: 500;

  svg {
    flex-shrink: 0;
  }
`;

export const ActivityTime = styled.div`
  display: flex;
  align-items: center;
  color: #6b7280;
  font-size: 12px;

  svg {
    flex-shrink: 0;
  }
`;
