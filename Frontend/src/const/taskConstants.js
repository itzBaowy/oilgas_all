// ============================================================
// Badge Tailwind colour maps
// ============================================================
export const SEVERITY_TAILWIND = {
  CRITICAL: "bg-red-500/15 text-red-400 border border-red-500/30",
  WARNING: "bg-amber-500/15 text-amber-400 border border-amber-500/30",
  FATAL: "bg-purple-500/15 text-purple-400 border border-purple-500/30",
};

export const STATUS_TAILWIND = {
  OPEN: "bg-blue-500/15 text-blue-400 border border-blue-500/30",
  ACKNOWLEDGED: "bg-indigo-500/15 text-indigo-400 border border-indigo-500/30",
  PENDING_VERIFICATION: "bg-amber-500/15 text-amber-400 border border-amber-500/30",
  "PENDING VERIFICATION": "bg-amber-500/15 text-amber-400 border border-amber-500/30",
  RESOLVED: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
  // Backward compatible aliases for legacy mock/API payloads.
  "IN PROGRESS": "bg-amber-500/15 text-amber-400 border border-amber-500/30",
  IN_PROGRESS: "bg-amber-500/15 text-amber-400 border border-amber-500/30",
  VERIFYING: "bg-amber-500/15 text-amber-400 border border-amber-500/30",
};

// ============================================================
// Filter / Tab options
// ============================================================
export const SEVERITY_OPTIONS = [
  { value: "CRITICAL", label: "Critical" },
  { value: "WARNING", label: "Warning" },
  { value: "FATAL", label: "Fatal" },
];

export const STATUS_OPTIONS = [
  { value: "OPEN", label: "Open" },
  { value: "ACKNOWLEDGED", label: "Acknowledged" },
  { value: "PENDING_VERIFICATION", label: "Pending Verification" },
  { value: "RESOLVED", label: "Resolved" },
];

export const TASK_TABS = [
  { key: "ALL", label: "All" },
  { key: "OPEN", label: "Open" },
  { key: "ACKNOWLEDGED", label: "Acknowledged" },
  { key: "PENDING_VERIFICATION", label: "Pending Verification" },
  { key: "CRITICAL", label: "Critical" },
];

// ============================================================
// Root Cause options (used in TaskDetailsModal)
// ============================================================
export const ROOT_CAUSE_OPTIONS = [
  { value: "sensor_drift", label: "Sensor Drift / Calibration Error" },
  { value: "mechanical_wear", label: "Mechanical Wear & Tear" },
  { value: "seal_failure", label: "Seal / Gasket Failure" },
  { value: "power_fault", label: "Power Supply Fault" },
  { value: "corrosion", label: "Corrosion / Contamination" },
  { value: "human_error", label: "Human Error / Mis-operation" },
  { value: "software_bug", label: "Software / Firmware Bug" },
  { value: "overload", label: "Overload / Overpressure" },
  { value: "other", label: "Other" },
];

// ============================================================
// Warehouse options (used in TaskDetailsModal equipment rows)
// ============================================================
export const WAREHOUSE_OPTIONS = [
  { value: "wh_a", label: "Warehouse Alpha" },
  { value: "wh_b", label: "Warehouse Beta" },
  { value: "wh_c", label: "Warehouse Gamma" },
];
