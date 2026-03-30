import styled from "styled-components";

export const Container = styled.div`
  padding: 24px;
  min-height: 100vh;
background: var(--background);`


export const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
`;

export const TitleSection = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

export const IconWrapper = styled.div`
  width: 56px;
  height: 56px;
  border-radius: 12px;
  background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
  display: flex;
  align-items: center;
  justify-content: center;

  svg {
    color: white;
  }
`;

export const Title = styled.h1`
  font-size: 28px;
  font-weight: 700;
color: "hsl(var(--foreground))"
  margin: 0;
`;

export const Subtitle = styled.p`
  font-size: 14px;
  color: #94a3b8;
  margin: 4px 0 0 0;
`;

export const ActionButtons = styled.div`
  display: flex;
  gap: 12px;
`;

export const AccessDenied = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  background: #1e293b;
  border-radius: 16px;
  color: #ef4444;

  svg {
    margin-bottom: 16px;
  }

  h3 {
    margin-bottom: 8px;
  }

  p {
    color: #94a3b8;
    text-align: center;
    max-width: 400px;
  }
`;

export const ErrorContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  background: #1e293b;
  border-radius: 16px;
  border: 1px solid rgba(239, 68, 68, 0.3);

  svg {
    color: #ef4444;
    margin-bottom: 16px;
  }

  h3 {
    color: #ef4444;
    margin-bottom: 8px;
  }

  p {
    color: #94a3b8;
    text-align: center;
    max-width: 500px;
  }
`;

export const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100px 20px;
  gap: 16px;

  p {
    color: #64748b;
    font-size: 14px;
  }
`;

export const ConfigGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;

  @media (max-width: 1400px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

export const ConfigCard = styled.div`
background: var(--background);
  border: 1px solid var(--border);

  border-radius: 16px;
  overflow: hidden;
`;

export const CardHeader = styled.div`
  background: ${(props) => props.$bg || "#334155"};
  padding: 20px 24px;
  display: flex;
  align-items: center;
  gap: 16px;
`;

export const CardIcon = styled.div`
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;

  svg {
    color: white;
  }
`;

export const CardTitle = styled.div`
  flex: 1;
`;

export const CardTitleText = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: white;
  margin: 0;
`;

export const CardSubtitle = styled.p`
  font-size: 12px;
  color: rgba(255, 255, 255, 0.7);
  margin: 4px 0 0 0;
`;

export const CardBody = styled.div`
  padding: 24px;
`;

export const FormGroup = styled.div`
  margin-bottom: 20px;

  &:last-child {
    margin-bottom: 0;
  }
`;

export const Label = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 500;
color: "hsl(var(--foreground))"
  margin-bottom: 8px;
`;

export const InputWrapper = styled.div`
  position: relative;
  display: flex;
  align-items: center;
`;

export const Input = styled.input`
  width: 100%;
  padding: 12px 16px;
  padding-right: ${(props) => (props.$unit ? "60px" : "16px")};
background: var(--background);
  border: 1px solid ${(props) => (props.$changed ? "#f59e0b" : "#334155")};
  border-radius: 8px;
color: "hsl(var(--foreground))"
  font-size: 16px;
  font-weight: 500;
  transition: all 0.2s;

  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
  }

  &::-webkit-inner-spin-button,
  &::-webkit-outer-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
`;

export const Unit = styled.span`
  position: absolute;
  right: 16px;
  color: #64748b;
  font-size: 14px;
  font-weight: 500;
`;

export const HelpText = styled.p`
  font-size: 12px;
  color: #64748b;
  margin: 8px 0 0 0;
  display: flex;
  align-items: center;
  gap: 6px;
`;

export const Toggle = styled.label`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
      border: 1px solid var(--border);

background: var(--background);
  border-radius: 8px;
  cursor: pointer;
`;

export const ToggleLabel = styled.span`
  font-size: 14px;
color: "hsl(var(--foreground))"
`;

export const ToggleSwitch = styled.div`
  width: 48px;
  height: 24px;
  background: ${(props) => (props.$active ? "#22c55e" : "#475569")};
  border-radius: 12px;
    border: 1px solid var(--border);

  position: relative;
  transition: background 0.2s;

  &::after {
    content: "";
    position: absolute;
    top: 2px;
    left: ${(props) => (props.$active ? "26px" : "2px")};
    width: 20px;
    height: 20px;
    background: white;
    border-radius: 50%;
    transition: left 0.2s;
  }
`;

export const HiddenCheckbox = styled.input`
  display: none;
`;

export const ChangeIndicator = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 2px 8px;
  background: rgba(245, 158, 11, 0.2);
  color: #f59e0b;
  font-size: 11px;
  font-weight: 500;
  border-radius: 4px;
  margin-left: 8px;
`;

export const SuccessMessage = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: rgba(34, 197, 94, 0.1);
  border: 1px solid rgba(34, 197, 94, 0.3);
  border-radius: 8px;
  color: #22c55e;
  font-size: 14px;
  margin-bottom: 24px;
`;
