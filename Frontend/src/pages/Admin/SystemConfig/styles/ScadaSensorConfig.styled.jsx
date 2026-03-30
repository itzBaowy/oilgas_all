import styled from "styled-components";

export const Container = styled.div`
  padding: 24px;
  min-height: 100vh;
  background: var(--background);
  transition: width 0.3s ease, padding 0.3s ease;
`;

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
  background: #d4413c;
  display: flex;
  align-items: center;
  justify-content: center;
  svg { color: white; }
`;

export const Title = styled.h1`
  font-size: 24px;
  font-weight: 700;
  color: hsl(var(--foreground));
  margin: 0;
`;

export const Subtitle = styled.p`
  font-size: 13px;
  color: #94a3b8;
  margin: 4px 0 0 0;
`;

export const ActionButtons = styled.div`
  display: flex;
  gap: 12px;
`;

export const ActionButton = styled.button`
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  border: 1px solid;
  background: ${props => {
    if (props.variant === 'primary') return '#4b7bec';
    if (props.variant === 'success') return '#20bf6b';
    if (props.variant === 'danger') return '#e8413e';
    return 'transparent';
  }};
  border-color: ${props => {
    if (props.variant) return 'transparent';
    return 'hsl(var(--border))';
  }};
  color: ${props => props.variant ? 'white' : 'hsl(var(--foreground))'};
  transition: 0.2s;
  &:hover { filter: brightness(1.1); }
`;

export const CancelButton = styled.button`
  padding: 8px 16px;
  background: transparent;
  border: none;
  color: #e2e8f0;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  &:hover { color: white; }
`;

export const ConfigGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;

  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
`;

export const ConfigCard = styled.div`
  background: var(--background);
  border: 1px solid var(--border);
  border-radius: 16px;
  overflow: hidden;
  height: 100%;
`;

export const CardHeader = styled.div`
  background: ${(props) => props.$bg || "#334155"};
  padding: 16px 24px;
  display: flex;
  align-items: center;
  gap: 16px;
`;

export const CardIcon = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  svg { color: white; }
`;

export const CardTitle = styled.div`
  flex: 1;
`;

export const CardTitleText = styled.h3`
  font-size: 15px;
  font-weight: 600;
  color: white;
  margin: 0;
`;

export const CardSubtitle = styled.p`
  font-size: 11px;
  color: rgba(255, 255, 255, 0.7);
  margin: 2px 0 0 0;
`;

export const CardBody = styled.div`
  padding: 24px;
`;

export const FormGroup = styled.div`
  margin-bottom: 20px;
  &:last-child { margin-bottom: 0; }
`;

export const Label = styled.label`
  display: block;
  font-size: 13px;
  font-weight: 500;
  color: hsl(var(--foreground));
  margin-bottom: 8px;
`;

export const InputWrapper = styled.div`
  display: flex;
  align-items: stretch; 
background: var(--background);
  border: 1px solid var(--border);
  border-radius: 8px;
  overflow: hidden; 
  transition: all 0.2s;
  &:focus-within {
    border-color: #3b82f6;
  }
`;

export const Input = styled.input`
  flex: 1;
  min-width: 0;
  padding: 10px 14px;
  background: transparent;
  border: none;
color: hsl(var(--foreground));
  font-size: 14px;
  outline: none;
  option {
color: hsl(var(--foreground));
background: var(--background);
  }
`;

export const Unit = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 14px;
  background: rgba(30, 41, 59, 0.4); 
  border-left: 1px solid var(--border); 
  color: #64748b;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  pointer-events: none; 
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
  margin-top: 10px;
`;

export const ToggleLabel = styled.span`
  font-size: 13px;
  background: var(--background);

  color: hsl(var(--foreground));
`;

export const ToggleSwitch = styled.div`
  width: 36px;
  height: 18px;
  background: ${(props) => (props.$active ? "#22c55e" : "#334155")};
  border-radius: 10px;
  position: relative;
  transition: 0.2s;
  &::after {
    content: "";
    position: absolute;
    top: 2px;
    left: ${(props) => (props.$active ? "20px" : "2px")};
    width: 14px;
    height: 14px;
    background: white;
    border-radius: 50%;
    transition: 0.2s;
  }
`;

export const HelpText = styled.p`
  font-size: 11px;
  color: #64748b;
  margin: 8px 0 0 0;
  font-style: italic;
`;

export const ModalOverlay = styled.div`
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background-color: rgba(0, 0, 0, 0.75);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
`;

export const ModalContent = styled.div`
  background: #0b0f17; /* Nền đen sâu */
  border: 1px solid #1e293b;
  border-radius: 12px;
  width: 100%;
  max-width: 460px;
  padding: 24px;
  position: relative;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
  animation: modalFadeIn 0.2s ease-out forwards;
  @keyframes modalFadeIn {
    from { opacity: 0; transform: translateY(10px) scale(0.98); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
`;

export const CloseButton = styled.button`
  position: absolute;
  top: 20px;
  right: 20px;
  background: transparent;
  border: none;
  color: #64748b;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  &:hover { color: white; }
`;

export const ModalHeader = styled.div`
  margin-bottom: 20px;
  h3 {
    margin: 0;
    font-size: 22px;
    font-weight: 700;
    color: white;
  }
`;

export const WarningBox = styled.div`
  display: flex;
  gap: 16px;
  background: #251214; /* Nền đỏ đen ngầu */
  border: 1px solid #4a1c1d;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 24px;
`;

export const WarningIconWrapper = styled.div`
  width: 44px;
  height: 44px;
  min-width: 44px;
  border-radius: 50%;
  background: #4a1c1d;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #f87171;
`;

export const WarningTextContent = styled.div`
  h4 { 
    margin: 0 0 8px 0; 
    color: #f87171; 
    font-size: 16px; 
    font-weight: 600; 
  }
  p { 
    margin: 0; 
    color: #cbd5e1; 
    font-size: 15px; 
    line-height: 1.5; 
  }
`;

export const ModalFooter = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  align-items: center;
`;