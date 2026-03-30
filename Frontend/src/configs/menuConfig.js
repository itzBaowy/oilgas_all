export const menuConfig = [
  {
    category: "SYSTEM",
    items: [
      {
        id: "dashboard",
        label: "Dashboard",
        name: "dashboard",
        icon: "LayoutDashboard",
        path: "dashboard",
      },

      {
        id: "user-management",
        label: "User Management",
        icon: "Users",
        subItems: [
          {
            id: "employee-list",
            name: "employee-list",
            label: "Employee List",
            icon: "Users",
            path: "employee-list",
          },
          {
            id: "roles-permissions",
            name: "roles-permissions",
            label: "Roles & Permissions",
            icon: "Settings",
            path: "role-permissions",
          },
        ],
      },
      {
        id: "system-settings",
        label: "System Settings",
        icon: "Settings",
        subItems: [
          {
            id: "thresholds",
            name: "thresholds",
            label: "Threshold Settings",
            icon: "Gauge",
            path: "thresholds",
          },
          {
            id: "scada-config",
            name: "scada-config",
            label: "SCADA/Sensor Config",
            icon: "Activity",
            path: "scada-config",
          },
        ],
      },
      {
        id: "audit-logs",
        name: "audit-logs",
        label: "Audit Logs",
        icon: "FileText",
        path: "audit-logs",
      },
       {
        id: "api-logs",
        name: "api-logs",
        label: "API Logs",
        icon: "FileText",
        path: "api-logs",
      },

    ],
  },
  {
    category: "OPERATIONS",
    items: [
      {
        id: "warehouse-management",
        label: "Warehouse Management",
        icon: "Warehouse",
        subItems: [
          {
            id: "warehouse-admin",
            name: "warehouse-admin",
            label: "Warehouse Admin",
            icon: "Warehouse",
            path: "warehouse-admin",
          },
          {
            id: "warehouse-management.warehouse-list",
            name: "inventory-control",
            label: "Inventory Control",
            icon: "List",
            path: "inventory-control",
          },
          {
            id: "warehouse-management.receive",
            name: "warehouse-receive",
            label: "Inventory Receive",
            icon: "ArrowDownLeft",
            path: "warehouse-receive",
          },
          {
            id: "warehouse-management.dispatch",
            name: "warehouse-dispatch",
            label: "Inventory Dispatch",
            icon: "ArrowUpRight",
            path: "warehouse-dispatch",
          },
        ],
      },
      {
        id: "equipment-general",
        label: "Equipment Management",
        icon: "Wrench",
        subItems: [
          {
            id: "equipment-general",
            name: "equipment-general",
            label: "Equipment General",
            icon: "List",
            path: "equipment-general",
          },
          {
            id: "maintenance-history",
            name: "maintenance-history",
            label: "Maintenance History",
            icon: "NotebookTabs",
            path: "maintenance-history",
          },
        ],
      },
      {
        id: "instrument-management",
        label: "Instrument Management",
        icon: "Wrench",
        subItems: [
          {
            id: "instrument-management",
            name: "instrument-general",
            label: "Instrument General",
            icon: "List",
            path: "instrument-general",
          },
          {
            id: "instrument-maintenance-history",
            name: "instrument-maintenance-history",
            label: "Maintenance History",
            icon: "ClipboardClock",
            path: "instrument-maintenance-history",
          },
        ],
      },
    ],
  },

  {
    category: "MY WORK",
    items: [
      {
        id: "my-tasks",
        name: "my-tasks",
        label: "My Tasks",
        icon: "ClipboardList",
        path: "my-tasks",
      },
    ],
  },

  {
    category: "Incident & Safety",
    items: [
      {
        id: "incident-management",
        label: "Incident Management",
        icon: "SearchAlert",
        subItems: [
          {
            id: "incident-management.realtime-alerts",
            name: "realtime-alerts",
            label: "Real-time Alerts",
            icon: "AlertTriangle",
            path: "realtime-alerts",
          },
          {
            id: "incident-management.action-approval",
            name: "action-approval",
            label: "Action Approval",
            icon: "ClipboardList",
            path: "action-approval",
          },
          {
            id: "incident-logs",
            name: "incident-logs",
            label: "Incident Logs",
            icon: "ClipboardClock",
            path: "incident-logs",
          },
        ],
      },
    ],
  },
  {
    category: "GLOBAL VIEW",
    items: [
      {
        id: "world-map",
        label: "World Map",
        name: "world-map",
        icon: "Globe",
        path: "world-map",
      },
    ],
  },
  {
    category: "COMMUNICATION",
    items: [
      {
        id: "chat-realtime",
        label: "Messages",
        name: "chat-realtime",
        icon: "MessageSquare",
        path: "chat-realtime",
      },
    ],
  },
];

export const permissionMenuMap = {
  VIEW_DASHBOARD: ["dashboard", "chat-realtime"],

  VIEW_USER: ["user-management", "employee-list"],
  CREATE_USER: ["user-management", "employee-list"],
  EDIT_USER: ["user-management", "employee-list"],
  DELETE_USER: ["user-management", "employee-list"],

  VIEW_ROLE: ["roles-permissions"],
  CREATE_ROLE: ["roles-permissions"],
  EDIT_ROLE: ["roles-permissions"],
  UPDATE_ROLE: ["roles-permissions"],
  DELETE_ROLE: ["roles-permissions"],
  MANAGE_PERMISSION: ["roles-permissions"],

  VIEW_AUDIT_LOG: ["audit-logs"],

  VIEW_SYSTEM_SETTINGS: ["system-settings"],
  UPDATE_SYSTEM_SETTINGS: ["system-settings"],

  CONFIG_THRESHOLD: ["thresholds"],
  CONFIG_SCADA: ["scada-config"],

  // EQUIPMENT_MANAGEMENT: ["equipment-general"],
  VIEW_EQUIPMENT: ["equipment-general", "maintenance-history"],
  CREATE_EQUIPMENT: ["equipment-general"],
  EDIT_EQUIPMENT: ["equipment-general"],
  DELETE_EQUIPMENT: ["equipment-general"],

  VIEW_EQUIPMENT_MAINTENANCE: ["maintenance-history"],
  SCHEDULE_EQUIPMENT_MAINTENANCE: ["maintenance-schedule"],

  // WAREHOUSE CRUD
  VIEW_WAREHOUSE: ["warehouse-management", "warehouse-admin"],
  CREATE_WAREHOUSE: ["warehouse-admin"],
  EDIT_WAREHOUSE: ["warehouse-admin"],
  DELETE_WAREHOUSE: ["warehouse-admin"],

  // INVENTORY CRUD
  VIEW_INVENTORY: [
    "warehouse-management",
    "warehouse-management.warehouse-list",
  ],
  RECEIVE_INVENTORY: ["warehouse-management.receive"],
  DISPATCH_INVENTORY: ["warehouse-management.dispatch"],

  VIEW_INCIDENT: [
    "incident-management",
    "incident-logs",
    "incident-management.realtime-alerts",
  ],
  VIEW_REALTIME_ALERTS: ["incident-management.realtime-alerts"],
  RESPOND_INCIDENT: ["incident-management", "incident-management.action-approval"], // Supervisor Only
  HANDLE_INCIDENT: ["incident-management.action-approval"],
  ACKNOWLEDGE_ALERT: ["incident-management.realtime-alerts"], // Engineer Only
  CONFIGURE_INCIDENT_THRESHOLDS: ["thresholds"], // Admin Only

  // ENGINEER - My Tasks
  VIEW_MY_TASKS: ["my-tasks"],
  HANDLE_TASK: ["my-tasks"],

  VIEW_MAINTENANCE: ["maintenance-schedule"],
  TRACK_MAINTENANCE: ["maintenance-schedule.track-progress"],

  VIEW_3D_INSTRUMENT: ["3d-simulator"],
  INTERACT_3D_INSTRUMENT: ["3d-simulator.equipment-interaction"],
  VIEW_OIL_TANK_STATUS: ["3d-simulator.oil-tank-status"],

  VIEW_INSTRUMENT: ["instrument-management", "instrument-maintenance-history"],
  CREATE_INSTRUMENT: ["instrument-management"],
  EDIT_INSTRUMENT: ["instrument-management"],
  DELETE_INSTRUMENT: ["instrument-management"],
  ASSIGN_ENGINEER: ["instrument-management.assign"],

  ASSIGN_ENGINEER_INSTRUMENT: ["assign-engineer"],

  VIEW_CONTROL_PANEL: ["equipment-interaction"],
  CONTROL_EQUIPMENT: ["equipment-interaction"],

  VIEW_OIL_OUTPUT: ["oil-output"],
  MONITOR_OIL_OUTPUT: ["monitor-oil-output"],
  VIEW_OIL_TRANSACTIONS: ["oil-transaction"],
  DISPATCH_OIL: ["oil-receive"],
  TRANSFER_OIL: ["oil-transfer"],

  VIEW_OFFLINE_DATA: ["offline-data"],
  SYNC_OFFLINE_DATA: ["offline-data"],

  MANAGE_BACKUP: ["system-settings"],
  DATA_RECOVERY: ["system-settings"],

  VIEW_WORLD_MAP: ["world-map"],
  
  VIEW_CHAT: ["chat-realtime"],
};

export function buildMenuByPermissions(userPermissions = []) {
  const allowedMenuIds = new Set();

  if (userPermissions.includes("ALL")) {
    return "ALL";
  }

  userPermissions.forEach((permission) => {
    const menuIds = permissionMenuMap[permission];
    if (menuIds) {
      menuIds.forEach((id) => allowedMenuIds.add(id));
    }
  });

  return allowedMenuIds;
}

export const filterMenu = (menu, allowedIds) => {
  return menu
    .map((category) => ({
      ...category,
      items: category.items.filter((item) => {
        const hasAccess = allowedIds === "ALL" || allowedIds.has(item.id);

        if (hasAccess && item.subItems) {
          item.subItems = item.subItems.filter(
            (sub) => allowedIds === "ALL" || allowedIds.has(sub.id),
          );
        }
        return hasAccess;
      }),
    }))
    .filter((cat) => cat.items.length > 0);
};
