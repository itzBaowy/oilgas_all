import styled from "styled-components";

// ============================================
// WAREHOUSE RECEIVE STYLED COMPONENTS
// Theme: Dark Industrial - Matching InventoryControl
// ============================================

// Page Container - Matching InventoryControl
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
    color: #3b82f6;
  }
`;

export const PageSubtitle = styled.p`
  font-size: 14px;
  color: #9ca3af;
  margin: 4px 0 0 0;
`;

// Form Card - Matching InventoryControl table container
export const FormCard = styled.div`
background: var(--background);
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

export const FormGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

export const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

// Section Title - Matching InventoryControl filter labels
export const SectionTitle = styled.h3`
  font-size: 12px;
  font-weight: 600;
color: hsl(var(--foreground));
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin-bottom: 8px;
`;

// Label - Matching InventoryControl filter labels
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

// Input - Matching InventoryControl filter inputs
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
    border-color: ${(props) => (props.$hasError ? "#ef4444" : "#3b82f6")};
    box-shadow: ${(props) =>
    props.$hasError ? "none" : "0 0 0 3px rgba(59, 130, 246, 0.1)"};
  }

  &::placeholder {
    color: #6b7280;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

// TextArea - Matching Input style
export const TextArea = styled.textarea`
  padding: 10px 14px;
background: var(--background);
  border: 1px solid ${(props) => (props.$hasError ? "#ef4444" : "#374151")};
  border-radius: 8px;
color: hsl(var(--foreground));
  font-size: 14px;
  transition: all 0.2s;
  resize: vertical;
  min-height: 80px;
  font-family: inherit;

  &:focus {
    outline: none;
    border-color: ${(props) => (props.$hasError ? "#ef4444" : "#3b82f6")};
    box-shadow: ${(props) =>
    props.$hasError ? "none" : "0 0 0 3px rgba(59, 130, 246, 0.1)"};
  }

  &::placeholder {
    color: #6b7280;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

// Select - Matching InventoryControl filter selects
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
    border-color: ${(props) => (props.$hasError ? "#ef4444" : "#3b82f6")};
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

// InfoText - Matching InventoryControl success color
export const InfoText = styled.p`
  font-size: 12px;
  color: #10b981;
  margin: 4px 0 0 0;
`;

export const FormActions = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 8px;
  padding-top: 20px;
  border-top: 1px solid #1f2937;
`;

