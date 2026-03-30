import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText } from 'lucide-react';
import CardContainer from './CardContainer';

const AuditLogCard = ({ logs, rolePath = 'admin' }) => {
  const navigate = useNavigate();

  return (
    <CardContainer
      title="Audit Logs"
      action={
        <button
          onClick={() => navigate(`/${rolePath}/audit-logs`)}
          className="text-xs text-blue-500 hover:text-blue-400 transition-colors"
        >
          View All →
        </button>
      }
    >
      <div className="space-y-3">
        {logs && logs.length > 0 ? (
          logs.map((log) => (
            <div
              key={log.id}
              className="flex items-start gap-4 p-4 rounded-lg bg-muted/40 hover:bg-muted/60 transition-colors border border-border/50 group"
            >
              <div className="flex-shrink-0 mt-1">
                <FileText
                  size={18}
                  className="text-blue-500 group-hover:text-blue-400 transition-colors"
                  strokeWidth={2}
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <p className="text-sm font-semibold text-foreground truncate group-hover:text-blue-500 transition-colors">
                    {log.action}
                  </p>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleDateString("vi-VN", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                  {log.description}
                </p>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-xs bg-background text-muted-foreground px-2 py-1 rounded border border-border font-medium">
                    {log.user}
                  </span>
                  {log.entityType && (
                    <span className="text-xs bg-blue-500/10 text-blue-600 dark:text-blue-300 px-2 py-1 rounded border border-blue-500/20 font-medium">
                      {log.entityType}
                      {log.entityName && `: ${log.entityName}`}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8 text-muted-foreground flex flex-col items-center gap-2">
            <FileText size={32} className="opacity-20" />
            <p className="text-sm">No audit logs available</p>
          </div>
        )}
      </div>
    </CardContainer>
  );
};

export default AuditLogCard;
