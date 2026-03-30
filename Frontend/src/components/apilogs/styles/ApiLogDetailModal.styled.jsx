import styled from "styled-components";

export const ModalContent = styled.div`
background: var(--background);
  border: 1px solid #334155;
  border-radius: 8px;
color: "hsl(var(--foreground))"
`;

export const ModalHeader = styled.div`
  padding: 24px;
  border-bottom: 1px solid #334155;
`;

export const ModalTitle = styled.h3`
  font-size: 20px;
  font-weight: 700;
color: "hsl(var(--foreground))"
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
`;

export const ModalBody = styled.div`
  padding: 24px;
  max-height: 60vh;
  overflow-y: auto;

  &::-webkit-scrollbar {
    width: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: #0f172a;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #334155;
    border-radius: 4px;
    
    &:hover {
      background: #475569;
    }
  }
`;

export const DetailSection = styled.div`
  margin-bottom: 24px;

  &:last-child {
    margin-bottom: 0;
  }
`;

export const SectionTitle = styled.h4`
  font-size: 14px;
  font-weight: 600;
  color: #3b82f6;
  margin: 0 0 12px 0;
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;

export const DetailGrid = styled.div`
  display: grid;
  grid-template-columns: 140px 1fr;
  gap: 12px;
  background: #0f172a;
  padding: 16px;
  border-radius: 6px;
  border: 1px solid #334155;
`;

export const DetailLabel = styled.div`
  font-size: 14px;
  color: #94a3b8;
  font-weight: 500;
`;

export const DetailValue = styled.div`
  font-size: 14px;
  color: #e2e8f0;
  word-break: break-all;
  font-family: ${(props) => (props.$mono ? "monospace" : "inherit")};
`;

export const CodeBlock = styled.pre`
  background: #0f172a;
  border: 1px solid #334155;
  border-radius: 6px;
  padding: 16px;
  overflow-x: auto;
  font-family: monospace;
  font-size: 13px;
  color: #e2e8f0;
  margin: 0;
  max-height: 300px;

  &::-webkit-scrollbar {
    height: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: #1e293b;
  }
  
  &::-webkit-scrollbar-thumb {
    background: #334155;
    border-radius: 4px;
    
    &:hover {
      background: #475569;
    }
  }
`;

export const ErrorBlock = styled.div`
  background: #ef444410;
  border: 1px solid #ef444440;
  border-radius: 6px;
  padding: 16px;
  color: #ef4444;
  font-family: monospace;
  font-size: 13px;
`;

export const ModalFooter = styled.div`
  padding: 16px 24px;
  border-top: 1px solid #334155;
  display: flex;
  justify-content: flex-end;
`;

export const Method = styled.span`
  font-weight: 600;
  font-size: 14px;
  color: ${(props) => {
    switch (props.$method) {
      case "GET":
        return "#3b82f6";
      case "POST":
        return "#10b981";
      case "PUT":
      case "PATCH":
        return "#f59e0b";
      case "DELETE":
        return "#ef4444";
      default:
        return "#94a3b8";
    }
  }};
`;

export const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 12px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 600;
  background: ${(props) => {
    if (props.$status >= 200 && props.$status < 300) return "#10b98120";
    if (props.$status >= 400 && props.$status < 500) return "#f59e0b20";
    if (props.$status >= 500) return "#ef444420";
    return "#64748b20";
  }};
  color: ${(props) => {
    if (props.$status >= 200 && props.$status < 300) return "#10b981";
    if (props.$status >= 400 && props.$status < 500) return "#f59e0b";
    if (props.$status >= 500) return "#ef4444";
    return "#64748b";
  }};
`;

export const ResponseTime = styled.span`
  font-family: monospace;
  color: ${(props) => {
    if (props.$time < 200) return "#10b981";
    if (props.$time < 500) return "#f59e0b";
    return "#ef4444";
  }};
  font-weight: 600;
`;
