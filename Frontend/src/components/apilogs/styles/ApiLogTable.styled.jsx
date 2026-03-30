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

export const Table = styled.table`
  width: 100%;
  min-width: 800px;
  table-layout: fixed;

  thead {
 background: #1b70e8;
 color:white;
     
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
      &:nth-child(2) { width: 15%; } /* User */
      &:nth-child(3) { width: 25%; } /* Action */
      &:nth-child(4) { width: 10%; } /* Status */
      &:nth-child(5) { width: 12%; } /* IP Address */
      &:nth-child(6) { width: 12%; } /* Response Time */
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
  }      }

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
    color: #cbd5e1;
  }
`;

export const UserInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow: hidden;
`;

export const UserEmail = styled.div`
  font-weight: 500;
color: "hsl(var(--foreground))"
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: help;
  
  &:hover {
    color: #e2e8f0;
  }
`;

export const UserId = styled.div`
  font-size: 12px;
  color: #64748b;
  font-family: monospace;
`;

export const Action = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow: hidden;
`;

export const Method = styled.span`
  font-weight: 600;
  font-size: 12px;
  white-space: nowrap;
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

export const Path = styled.div`
  font-size: 12px;
  color: #94a3b8;
  font-family: monospace;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
  cursor: help;
  
  &:hover {
    color: #cbd5e1;
  }
`;

export const StatusBadge = styled.span`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 4px 12px;
  border-radius: 9999px;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
  background: ${(props) => {
    const statusCode = props.$status;
    if (statusCode >= 200 && statusCode < 300) return "#10b98120";
    if (statusCode >= 400 && statusCode < 500) return "#f59e0b20";
    if (statusCode >= 500) return "#ef444420";
    return "#64748b20";
  }};
  color: ${(props) => {
    const statusCode = props.$status;
    if (statusCode >= 200 && statusCode < 300) return "#10b981";
    if (statusCode >= 400 && statusCode < 500) return "#f59e0b";
    if (statusCode >= 500) return "#ef4444";
    return "#64748b";
  }};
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

export const ResponseTime = styled.div`
  font-family: monospace;
  font-weight: 600;
  font-size: 13px;
  white-space: nowrap;
  color: ${(props) => {
    if (props.$time < 200) return "#10b981";
    if (props.$time < 500) return "#f59e0b";
    return "#ef4444";
  }};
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
    border-color: #3b82f6;
    color: #3b82f6;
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
