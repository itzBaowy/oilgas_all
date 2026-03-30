import React from "react";
import {
  AlertCircle,
  AlertTriangle,
  Zap,
  PlayCircle,
  CheckCircle,
  Settings,
} from "lucide-react";

// ── Severity icon ──────────────────────────────────────────────
export const getSeverityIcon = (severity, size = 12) => {
  switch (severity?.toUpperCase()) {
    case "CRITICAL":
      return <AlertCircle size={size} />;
    case "WARNING":
      return <AlertTriangle size={size} />;
    case "FATAL":
      return <Zap size={size} />;
    default:
      return <AlertCircle size={size} />;
  }
};

// ── Status icon ────────────────────────────────────────────────
export const getStatusIcon = (status, size = 12) => {
  switch (status?.toUpperCase()) {
    case "OPEN":
      return <PlayCircle size={size} />;
    case "ACKNOWLEDGED":
      return <Settings size={size} />;
    case "PENDING VERIFICATION":
    case "PENDING_VERIFICATION":
      return <Zap size={size} />;
    case "RESOLVED":
      return <CheckCircle size={size} />;
    case "IN PROGRESS":
    case "IN_PROGRESS":
    case "VERIFYING":
      return <Zap size={size} />;
    default:
      return <PlayCircle size={size} />;
  }
};

// ── Time display ───────────────────────────────────────────────
/** Returns the value as-is or an em-dash when falsy */
export const formatTimeAgo = (value) => value || "—";
