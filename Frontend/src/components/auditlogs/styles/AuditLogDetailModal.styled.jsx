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
background: var(--background);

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
  color: #8b5cf6;
  margin: 0 0 12px 0;
  text-transform: uppercase;
  letter-spacing: 0.05em;
`;

export const DetailGrid = styled.div`
  display: grid;
  grid-template-columns: 140px 1fr;
  gap: 12px;
background: var(--background);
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
background: var(--background);
  border: 1px solid #334155;
  border-radius: 6px;
  padding: 16px;
  overflow-x: auto;
  font-family: monospace;
  font-size: 13px;
color: "hsl(var(--foreground));  margin: 0;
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

export const ModalFooter = styled.div`
  padding: 16px 24px;
  border-top: 1px solid #334155;
  display: flex;
  justify-content: flex-end;
`;

export const ActionBadge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  background: ${(props) => {
    const action = props.$action;
    if (action?.includes("CREATE")) return "#10b98120";
    if (action?.includes("UPDATE") || action?.includes("EDIT")) return "#f59e0b20";
    if (action?.includes("DELETE")) return "#ef444420";
    if (action?.includes("LOGIN") || action?.includes("LOGOUT")) return "#3b82f620";
    return "#64748b20";
  }};
  color: ${(props) => {
    const action = props.$action;
    if (action?.includes("CREATE")) return "#10b981";
    if (action?.includes("UPDATE") || action?.includes("EDIT")) return "#f59e0b";
    if (action?.includes("DELETE")) return "#ef4444";
    if (action?.includes("LOGIN") || action?.includes("LOGOUT")) return "#3b82f6";
    return "#64748b";
  }};
`;

export const RoleBadge = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 4px 12px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 600;
  background: #8b5cf620;
  color: #8b5cf6;
`;

export const EntityType = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  background: #64748b20;
  color: #94a3b8;
`;
