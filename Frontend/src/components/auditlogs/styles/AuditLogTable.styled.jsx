import styled from "styled-components";

export const TableWrapper = styled.div`
background: var(--background);
  border: 1px solid #334155;
  border-radius: 8px;
  overflow: hidden;
`;

export const TableScroll = styled.div`
  overflow-x: auto;
  
  &::-webkit-scrollbar {
    height: 8px;
  }
  
  &::-webkit-scrollbar-track {
background: var(--background);
  }
  
  &::-webkit-scrollbar-thumb {
background: var(--background);
    border-radius: 4px;
    
    &:hover {
background: var(--background);
    }
  }
`;

export const Table = styled.table`
  width: 100%;
  min-width: 900px;
  table-layout: fixed;

  thead {
 background: #1b70e8;    
    tr {
      border-bottom: 1px solid #334155;
    }

    th {
      padding: 16px;
      text-align: left;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
color: "hsl(var(--foreground))"
      letter-spacing: 0.05em;
      white-space: nowrap;
      
      &:nth-child(1) { width: 12%; } /* Timestamp */
      &:nth-child(2) { width: 18%; } /* User */
      &:nth-child(3) { width: 15%; } /* Action */
      &:nth-child(4) { width: 18%; } /* Entity */
      &:nth-child(5) { width: 10%; } /* Role */
      &:nth-child(6) { width: 12%; } /* IP Address */
      &:nth-child(7) { width: 8%; }  /* Details */
    }
  }

  tbody {
    tr {
      border-bottom: 1px solid #334155;
      transition: all 0.2s ease;

      &:hover {
&:hover {
    background: rgba(168, 85, 247, 0.05);
  }    }

      &:last-child {
        border-bottom: none;
      }
    }

    td {
      padding: 16px;
      font-size: 14px;
color: "hsl(var(--foreground))"
      vertical-align: middle;
      overflow: hidden;
    }
  }
`;

export const Timestamp = styled.div`
color: "hsl(var(--foreground))"
  font-family: monospace;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: help;
  
  &:hover {
color: "hsl(var(--foreground))"
  }
`;

export const UserInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow: hidden;
`;

export const UserName = styled.div`
  font-weight: 600;
color: "hsl(var(--foreground))"
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: help;
  
  &:hover {
    color: #e2e8f0;
  }
`;

export const UserEmail = styled.div`
  font-size: 12px;
color: "hsl(var(--foreground))"
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: help;
  
  &:hover {
    color: #94a3b8;
  }
`;

export const ActionBadge = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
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

export const EntityInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow: hidden;
`;

export const EntityType = styled.div`
  font-size: 11px;
  font-weight: 600;
color: "hsl(var(--foreground))"
  text-transform: uppercase;
  letter-spacing: 0.05em;
  white-space: nowrap;
`;

export const EntityName = styled.div`
  font-size: 13px;
color: "hsl(var(--foreground))"
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: help;
  
  &:hover {
    color: #ffffff;
  }
`;

export const QuantityBadge = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
  background: #3b82f620;
  color: #3b82f6;
  border: 1px solid #3b82f640;
  flex-shrink: 0;
`;

export const RoleBadge = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px 12px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  background: #8b5cf620;
  color: #8b5cf6;
`;

export const IPAddress = styled.div`
  font-family: monospace;
  color: #94a3b8;
  font-size: 13px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: help;
  
  &:hover {
    color: #cbd5e1;
  }
`;

export const ActionButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: transparent;
  border: 1px solid #334155;
  border-radius: 6px;
  color: #94a3b8;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: #334155;
    border-color: #8b5cf6;
    color: #8b5cf6;
  }

  svg {
    width: 16px;
    height: 16px;
  }
`;

export const LoadingState = styled.div`
  text-align: center;
  padding: 48px;
  color: #94a3b8;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;

  svg {
    animation: spin 1s linear infinite;
  }

  @keyframes spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }
`;

export const EmptyState = styled.div`
  text-align: center;
  padding: 48px;
  color: #94a3b8;
  
  p {
    margin: 0;
  }
`;
