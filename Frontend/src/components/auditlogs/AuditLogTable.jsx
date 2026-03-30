import React from "react";
import { Eye, RefreshCw } from "lucide-react";
import { formatDateTime } from "@/utils/FormatDate";
import { TooltipCommon } from "@/components/common/Tooltip";
import * as S from "./styles/AuditLogTable.styled";

const AuditLogTable = ({ data, onViewDetail, loading }) => {
  const truncateText = (text, maxLength = 20) => {
    if (!text || text.length <= maxLength) return text;
    return `${text.substring(0, maxLength)}...`;
  };

  if (loading) {
    return (
      <S.TableWrapper>
        <S.LoadingState>
          <RefreshCw className="w-6 h-6" />
          Loading audit logs...
        </S.LoadingState>
      </S.TableWrapper>
    );
  }

  if (!data || data.length === 0) {
    return (
      <S.TableWrapper>
        <S.EmptyState>
          <p>No audit logs found matching your criteria.</p>
        </S.EmptyState>
      </S.TableWrapper>
    );
  }

  return (
    <S.TableWrapper>
      <S.TableScroll>
        <S.Table>
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>User</th>
              <th>Action</th>
              <th>Entity</th>
              <th>Role</th>
              <th>IP Address</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {data.map((log) => {
              const formattedDateTime = formatDateTime(log.createdAt);
              const userName = log.userName || "Unknown";
              const userEmail = log.userEmail || "N/A";
              
              return (
                <tr key={log.id}>
                  <td>
                    <TooltipCommon text={formattedDateTime} side="top">
                      <S.Timestamp>{truncateText(formattedDateTime, 16)}</S.Timestamp>
                    </TooltipCommon>
                  </td>
                  <td>
                    <S.UserInfo>
                      <TooltipCommon text={userName} side="top">
                        <S.UserName>{truncateText(userName, 20)}</S.UserName>
                      </TooltipCommon>
                      <TooltipCommon text={userEmail} side="top">
                        <S.UserEmail>{truncateText(userEmail, 20)}</S.UserEmail>
                      </TooltipCommon>
                    </S.UserInfo>
                  </td>
                  <td>
                    <S.ActionBadge $action={log.action}>
                      {log.action}
                    </S.ActionBadge>
                  </td>
                  <td>
                    <S.EntityInfo>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', width: '100%' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                          <S.EntityType>{log.entityType}</S.EntityType>
                          <TooltipCommon text={log.entityName} side="top">
                            <S.EntityName>{truncateText(log.entityName, 25)}</S.EntityName>
                          </TooltipCommon>
                        </div>
                        {log.quantity && (
                          <S.QuantityBadge>{log.quantity}</S.QuantityBadge>
                        )}
                      </div>
                    </S.EntityInfo>
                  </td>
                  <td>
                    <S.RoleBadge>{log.roleName}</S.RoleBadge>
                  </td>
                  <td>
                    <TooltipCommon text={log.ipAddress} side="top">
                      <S.IPAddress>{truncateText(log.ipAddress, 15)}</S.IPAddress>
                    </TooltipCommon>
                  </td>
                  <td>
                    <S.ActionButton onClick={() => onViewDetail(log)}>
                      <Eye />
                    </S.ActionButton>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </S.Table>
      </S.TableScroll>
    </S.TableWrapper>
  );
};

export default AuditLogTable;
