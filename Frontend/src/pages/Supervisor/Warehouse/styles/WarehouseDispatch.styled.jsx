import styled from "styled-components";

export const Container = styled.div`
  padding: 2rem;
background: var(--background);
  min-height: 100vh;
color: hsl(var(--foreground));
`;

export const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
`;

export const Title = styled.h1`
  font-size: 1.875rem;
  font-weight: 700;
background: var(--background);
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

export const Subtitle = styled.p`
  font-size: 0.875rem;
  color: #9ca3af;
  margin-top: 0.25rem;
`;

export const FormCard = styled.div`
color: hsl(var(--foreground));
  border: 1px solid #1f2937;
  border-radius: 12px;
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
`;

export const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

// NEW: Two column grid layout
export const FormGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

export const FormColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

export const FormSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

export const SectionTitle = styled.h3`
  font-size: 12px;
  font-weight: 600;
  color: #9ca3af;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
`;

export const FormRow = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
`;

export const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const Label = styled.label`
  font-size: 12px;
  color: #9ca3af;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 500;
`;

export const Required = styled.span`
  color: #ef4444;
`;

export const Input = styled.input`
  padding: 10px 14px;
background: var(--background);
  border: 1px solid ${(props) => (props.$hasError ? "#ef4444" : "#374151")};
  border-radius: 8px;
color: hsl(var(--foreground));
  font-size: 14px;
  transition: all 0.2s;

  &:focus {
    outline: none;
    border-color: ${(props) => (props.$hasError ? "#ef4444" : "#f59e0b")};
    box-shadow: ${(props) =>
    props.$hasError ? "none" : "0 0 0 3px rgba(245, 158, 11, 0.1)"};
  }

  &::placeholder {
    color: #6b7280;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export const Select = styled.select`
  padding: 10px 14px;
background: var(--background);
  border: 1px solid ${(props) => (props.$hasError ? "#ef4444" : "#374151")};
  border-radius: 8px;
color: hsl(var(--foreground));
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;

  &:focus {
    outline: none;
    border-color: ${(props) => (props.$hasError ? "#ef4444" : "#f59e0b")};
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  option {
background: var(--background);
color: hsl(var(--foreground));
  }
`;

export const ErrorText = styled.span`
  font-size: 12px;
  color: #ef4444;
  margin-top: 4px;
`;

export const TimestampDisplay = styled.div`
  padding: 10px 14px;
  background: #1f2937;
  border: 1px solid #374151;
  border-radius: 8px;
  color: #10b981;
  font-size: 14px;
  font-family: "Courier New", monospace;
  font-weight: 600;
  letter-spacing: 0.5px;
`;

export const FormActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 8px;
  padding-top: 20px;
  border-top: 1px solid #1f2937;
  grid-column: 1 / -1;
`;

// ============================================
// WAREHOUSE DISPATCH STYLED COMPONENTS
// Theme: Dark Industrial - Matching InventoryControl & Receive
// ============================================

export const PageContainer = styled.div`
  padding: 24px;
  min-height: 100%;
background: var(--background);
`;

export const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 60vh;
`;

// Page Header - Matching InventoryControl
export const PageHeader = styled.div`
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

export const PageTitle = styled.h1`
  font-size: 28px;
  font-weight: 600;
color: hsl(var(--foreground));
  margin: 0;

  span {
    color: #f59e0b; // Amber color for Dispatch - different from Receive's blue
  }
`;

export const PageSubtitle = styled.p`
  font-size: 14px;
  color: #9ca3af;
  margin: 4px 0 0 0;
`;

export const InfoText = styled.p`
  font-size: 12px;
  color: #f59e0b;
  margin: 4px 0 0 0;
`;
