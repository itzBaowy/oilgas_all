import ComingSoon from "@/TestComponent/commingsoon";
import React, { lazy, Suspense } from "react";

const componentMap = {
  //Hãy import component chính của các bạn vào đây nha
  dashboard: lazy(() => import("../layouts/DashboardLayout")),

  // ADMIN - User Management
  "employee-list": lazy(() => import("../pages/Admin/UserManagement/UserList")),
  // ADMIN - Role Management
  "roles-permissions": lazy(() => import("../pages/Admin/Role/RoleList")),  
  // SHARED - Equipment Management (Admin, Supervisor, Engineer)
  "equipment-general": lazy(() => import("../pages/Equipment/EquipmentList")),
  "maintenance-history": lazy(() =>
    import("../pages/Equipment/MaintenanceHistoryList")
  ),

  // SHARED - Instrument Management (Admin, Supervisor, Engineer)
  "instrument-management": lazy(() =>
    import("../pages/Instrument/InstrumentList")
  ),
  "instrument-maintenance-history": lazy(() =>
    import("../pages/Instrument/InstrumentMaintenanceHistoryList")
  ),

  // // SUPERVISOR - Equipment Management
  // "equipment-general": lazy(() => import("../pages/Supervisor/Equipment/EquipmentList")),
  // "maintenance-history": lazy(() => import("../pages/Supervisor/Equipment/MaintenanceHistoryList")),

  // SUPERVISOR + ADMIN - Warehouse Management
  "warehouse-management.warehouse-list": lazy(() =>
    import("../pages/Supervisor/Warehouse/InventoryControl")
  ),
  "warehouse-management.receive": lazy(() =>
    import("../pages/Supervisor/Warehouse/WarehouseReceive")
  ),
  "warehouse-management.dispatch": lazy(() =>
    import("../pages/Supervisor/Warehouse/WarehouseDispatch")
  ),

  // ADMIN - Warehouse Management
  "warehouse-admin": lazy(() =>
    import("../pages/Admin/WarehouseManagement/WarehouseAdmin")
  ),

  // Oil Transaction
  "warehouse-management.oil-transaction": lazy(() =>
    import("../pages/Supervisor/Warehouse/OilControl")
  ),
  // ADMIN - Api Logs
  "api-logs": lazy(() => import("../pages/Admin/ApiLogs/ApiLogs")),

  // ADMIN - Audit Logs
  "audit-logs": lazy(() => import("../pages/Admin/AuditLogs/AuditLogs")),
  // ADMIN - System Configuration (Incident Thresholds)
  thresholds: lazy(() =>
    import("../pages/Admin/SystemConfig/IncidentThresholds")
  ),

  // ADMIN - System Configuration (Scada Sensor Config)
  "scada-config": lazy(() => import("../pages/Admin/SystemConfig/ScadaSensorConfig")),

  // INCIDENT MANAGEMENT - 3 Branch Architecture
  // Branch 1: Real-time Alerts (Engineer acknowledges, all roles view)
  "incident-management.realtime-alerts": lazy(() =>
    import("../pages/Supervisor/Incident/RealTimeAlertsPage")
  ),
  // Branch 2: Action Approval / Incident Response (Supervisor exclusive)
  "incident-management.action-approval": lazy(() =>
    import("../pages/Supervisor/Incident/ActionApprovalPage")
  ),
  // Branch 3: Incident Logs (all roles view)
  "incident-logs": lazy(() =>
    import("../pages/Supervisor/Incident/IncidentList")
  ),
  // Parent menu - redirects to real-time alerts as default
  "incident-management": lazy(() =>
    import("../pages/Supervisor/Incident/RealTimeAlertsPage")
  ),

  "world-map": lazy(() => import("../pages/Admin/WorldMap/WorldMap")),

  // ENGINEER - My Tasks
  "my-tasks": lazy(() => import("../pages/Engineer/MyTasks/MyTaskPage")),

  // Chat Realtime
  "chat-realtime": lazy(() => import("../pages/ChatRealTime/ChatRealTimePage")),
};

//inventory

const DynamicComponent = ({ loaderId, componentName }) => {
  const Component = componentMap[loaderId];

  if (!Component) {
    return <ComingSoon componentName={componentName} />;
  }

  return (
    <Suspense fallback={<div className="loading">Loading Module...</div>}>
      <Component />
    </Suspense>
  );
};

export default DynamicComponent;
