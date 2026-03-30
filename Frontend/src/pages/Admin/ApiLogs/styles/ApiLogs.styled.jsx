import styled from "styled-components";


// Container
export const Container = styled.div`
  padding: 24px;
  min-height: 100%;
background: var(--background);
color: "hsl(var(--foreground))"
`;

// Header Section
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

  span {
    color: #3b82f6;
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

// Filter Section (if needed separately)
export const FilterSection = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 20px;

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

// Search Input Container
export const SearchContainer = styled.div`
  position: relative;
  flex: 1;
  min-width: 250px;

  svg {
    position: absolute;
    left: 14px;
    top: 50%;
    transform: translateY(-50%);
    color: #64748b;
    width: 18px;
    height: 18px;
    pointer-events: none;
  }

  input {
    width: 100%;
    padding: 10px 14px 10px 42px;
background: var(--background);
    border: 1px solid #334155;
    border-radius: 8px;
color: "hsl(var(--foreground))"
    font-size: 14px;
    transition: all 0.2s ease;

    &:hover {
      border-color: #475569;
    }

    &:focus {
      outline: none;
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    &::placeholder {
      color: #64748b;
    }
  }
`;

// Export Buttons Group
export const ExportButtons = styled.div`
  display: flex;
  gap: 8px;

  @media (max-width: 768px) {
    width: 100%;
    
    button {
      flex: 1;
    }
  }
`;

// Pagination Wrapper
export const PaginationWrapper = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 24px;
  padding: 16px 20px;
background: var(--background);
  border: 1px solid #334155;
  border-radius: 8px;
  flex-wrap: wrap;
  gap: 16px;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

export const PaginationInfo = styled.div`
  font-size: 14px;
color: "hsl(var(--foreground))"
  font-weight: 500;

  strong {
    color: #ffffff;
    font-weight: 600;
  }
`;

export const PaginationControls = styled.div`
  display: flex;
  gap: 8px;
  align-items: center;

  @media (max-width: 768px) {
    justify-content: center;
    width: 100%;
  }
`;

export const PageButton = styled.button`
  padding: 8px 12px;
  background: ${(props) => (props.active ? "#3b82f6" : "#1e293b")};
  color: ${(props) => (props.active ? "#ffffff" : "#94a3b8")};
  border: 1px solid ${(props) => (props.active ? "#3b82f6" : "#334155")};
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: ${(props) => (props.disabled ? "not-allowed" : "pointer")};
  opacity: ${(props) => (props.disabled ? 0.5 : 1)};
  transition: all 0.2s ease;
  min-width: 40px;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover:not(:disabled) {
    background: ${(props) => (props.active ? "#2563eb" : "#334155")};
    border-color: ${(props) => (props.active ? "#2563eb" : "#475569")};
  }

  svg {
    width: 16px;
    height: 16px;
  }
`;

// Page Size Selector
export const PageSizeSelector = styled.select`
  padding: 8px 12px;
  background: #1e293b;
background: var(--background);
  border: 1px solid #334155;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: #475569;
  }

  &:focus {
    outline: none;
    border-color: #3b82f6;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
  }

  option {
background: var(--background);
color: "hsl(var(--foreground))"
  }
`;
