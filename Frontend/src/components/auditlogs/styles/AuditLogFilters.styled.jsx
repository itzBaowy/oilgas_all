import styled from "styled-components";

// Filter Section - horizontal layout like WarehouseAdmin
export const FiltersSection = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 20px;
  padding: 16px;
background: var(--background);
  border-radius: 12px;
  border: 1px solid #1f2937;
`;

export const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 150px;
  flex: 1;
`;

export const FilterLabel = styled.label`
  font-size: 12px;
color: "hsl(var(--foreground))"
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 500;
`;

export const FilterInput = styled.input`
  padding: 10px 14px;
background: var(--background);
  border: 1px solid #374151;
  border-radius: 8px;
color: "hsl(var(--foreground))"
  font-size: 14px;
  width: 100%;
  transition: all 0.2s;

  &:focus {
    outline: none;
    border-color: #8b5cf6;
    box-shadow: 0 0 0 3px rgba(139, 92, 246, 0.1);
  }

  &::placeholder {
background: var(--background);
  }
`;

export const FilterSelect = styled.select`
  padding: 10px 14px;
background: var(--background);
  border: 1px solid #374151;
  border-radius: 8px;
color: "hsl(var(--foreground))"
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;

  &:focus {
    outline: none;
    border-color: #8b5cf6;
  }

  option {
background: var(--background);
color: "hsl(var(--foreground))"
  }
`;

export const FilterActions = styled.div`
  display: flex;
  gap: 8px;

  @media (max-width: 768px) {
    width: 100%;
    
    button {
      flex: 1;
    }
  }
`;
