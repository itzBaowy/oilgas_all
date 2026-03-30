import React from "react";
import { Eye, RefreshCw } from "lucide-react";
import { formatDateTime } from "@/utils/FormatDate";
import { TooltipCommon } from "@/components/common/Tooltip";
import * as S from "../apilogs/styles/ApiLogTable.styled";

const ApiLogTable = ({ data, onViewDetail, loading }) => {
  const truncatePath = (path, maxLength = 50) => {
    if (path.length <= maxLength) return path;
    return `${path.substring(0, maxLength)}...`;
  };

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
              <th>Status</th>
              <th>IP Address</th>
              <th>Response Time</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {data.map((log) => {
              const formattedDateTime = formatDateTime(log.createdAt);
              const userEmail = log.userEmail || "Anonymous";

              return (
                <tr key={log.id}>
                  <td>
                    <TooltipCommon text={formattedDateTime} side="top">
                      <S.Timestamp>{truncateText(formattedDateTime, 16)}</S.Timestamp>
                    </TooltipCommon>
                  </td>
                  <td>
                    <S.UserInfo>
                      <TooltipCommon text={userEmail} side="top">
                        <S.UserEmail>{truncateText(userEmail, 20)}</S.UserEmail>
                      </TooltipCommon>
                      {log.userId && (
                        <S.UserId>{log.userId.slice(0, 12)}...</S.UserId>
                      )}
                    </S.UserInfo>
                  </td>
                  <td>
                    <S.Action>
                      <S.Method $method={log.method}>{log.method}</S.Method>
                      <TooltipCommon text={log.path} side="top">
                        <S.Path>{truncatePath(log.path)}</S.Path>
                      </TooltipCommon>
                    </S.Action>
                  </td>
                  <td>
                    <S.StatusBadge $status={log.statusCode}>
                      {log.statusCode}
                    </S.StatusBadge>
                  </td>
                  <td>
                    <TooltipCommon text={log.ipAddress} side="top">
                      <S.IPAddress>{truncateText(log.ipAddress, 15)}</S.IPAddress>
                    </TooltipCommon>
                  </td>
                  <td>
                    <S.ResponseTime $time={log.responseTime}>
                      {log.responseTime}ms
                    </S.ResponseTime>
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

export default ApiLogTable;