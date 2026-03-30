export const PERMISSION_DEPENDENCIES = {
  // User Management - cần VIEW_ROLE để tạo/sửa user (vì phải chọn role)
  CREATE_USER: ["VIEW_ROLE"],
  EDIT_USER: ["VIEW_ROLE"],

  // Inventory Operations - cần VIEW_EQUIPMENT để nhận/xuất hàng (vì phải chọn equipment)
  RECEIVE_INVENTORY: ["VIEW_EQUIPMENT", "VIEW_WAREHOUSE"],
  DISPATCH_INVENTORY: ["VIEW_EQUIPMENT", "VIEW_WAREHOUSE"],

  // Equipment Management - cần VIEW permission trước khi có thể CUD
  CREATE_EQUIPMENT: ["VIEW_EQUIPMENT"],
  EDIT_EQUIPMENT: ["VIEW_EQUIPMENT"],
  DELETE_EQUIPMENT: ["VIEW_EQUIPMENT"],

  // Warehouse Management - cần VIEW permission trước
  CREATE_WAREHOUSE: ["VIEW_WAREHOUSE"],
  EDIT_WAREHOUSE: ["VIEW_WAREHOUSE"],
  DELETE_WAREHOUSE: ["VIEW_WAREHOUSE"],

  // Inventory Management - cần VIEW_INVENTORY trước
  CREATE_INVENTORY: ["VIEW_INVENTORY"],
  EDIT_INVENTORY: ["VIEW_INVENTORY"],
  DELETE_INVENTORY: ["VIEW_INVENTORY"],

  // Instrument Management - cần VIEW permission trước
  CREATE_INSTRUMENT: ["VIEW_INSTRUMENT"],
  EDIT_INSTRUMENT: ["VIEW_INSTRUMENT"],
  DELETE_INSTRUMENT: ["VIEW_INSTRUMENT"],

  // Engineer task workspace
  HANDLE_TASK: ["VIEW_MY_TASKS"],

  // Oil Management - cần các VIEW permissions liên quan
  VIEW_OIL_TRANSACTIONS: ["VIEW_INVENTORY"],
  EXTRACT_OIL: ["VIEW_INSTRUMENT", "VIEW_INVENTORY"],
  DISPATCH_OIL: ["VIEW_INSTRUMENT", "VIEW_WAREHOUSE", "VIEW_INVENTORY"],
  TRANSFER_OIL: ["VIEW_WAREHOUSE", "VIEW_INVENTORY"],
  VIEW_OIL_OUTPUT: ["VIEW_INSTRUMENT", "VIEW_INVENTORY"],
  MONITOR_OIL_OUTPUT: ["VIEW_INSTRUMENT", "VIEW_INVENTORY"],
  VIEW_OIL_TANK_STATUS: ["VIEW_WAREHOUSE", "VIEW_INVENTORY"],
};

/**
 * Friendly names for permissions (for error messages)
 */
export const PERMISSION_LABELS = {
  VIEW_ROLE: "View Roles",
  VIEW_EQUIPMENT: "View Equipment",
  VIEW_WAREHOUSE: "View Warehouse",
  VIEW_INVENTORY: "View Inventory",
  VIEW_INSTRUMENT: "View Instrument",
  CREATE_USER: "Create User",
  EDIT_USER: "Update User",
  RECEIVE_INVENTORY: "Receive Inventory",
  DISPATCH_INVENTORY: "Dispatch Inventory",
  CREATE_EQUIPMENT: "Create Equipment",
  EDIT_EQUIPMENT: "Update Equipment",
  DELETE_EQUIPMENT: "Delete Equipment",
  CREATE_WAREHOUSE: "Create Warehouse",
  EDIT_WAREHOUSE: "Update Warehouse",
  DELETE_WAREHOUSE: "Delete Warehouse",
  VIEW_MY_TASKS: "View My Tasks",
  HANDLE_TASK: "Handle Assigned Tasks",
  // Oil Management labels
  VIEW_OIL_TRANSACTIONS: "View Oil Transactions",
  EXTRACT_OIL: "Extract Oil",
  DISPATCH_OIL: "Dispatch Oil",
  TRANSFER_OIL: "Transfer Oil",
  VIEW_OIL_OUTPUT: "View Oil Output",
  MONITOR_OIL_OUTPUT: "Monitor Oil Output",
  VIEW_OIL_TANK_STATUS: "View Oil Tank Status",
};

export const validatePermissionDependencies = (selectedPermissions = []) => {
  const missingDependencies = [];

  selectedPermissions.forEach((permission) => {
    const requiredPermissions = PERMISSION_DEPENDENCIES[permission];

    if (requiredPermissions) {
      const missing = requiredPermissions.filter(
        (required) => !selectedPermissions.includes(required)
      );

      if (missing.length > 0) {
        missingDependencies.push({
          permission,
          permissionLabel: PERMISSION_LABELS[permission] || permission,
          required: missing,
          requiredLabels: missing.map((p) => PERMISSION_LABELS[p] || p),
        });
      }
    }
  });

  return {
    isValid: missingDependencies.length === 0,
    missingDependencies,
  };
};

export const generateDependencyErrorMessage = (missingDependencies) => {
  if (missingDependencies.length === 0) return "";

  const messages = missingDependencies.map((dep) => {
    const requiredList = dep.requiredLabels.join(", ");
    return `• "${dep.permissionLabel}" requires: ${requiredList}`;
  });

  return `Missing required permissions:\n${messages.join("\n")}`;
};

export const autoAddDependencies = (currentPermissions, newPermission) => {
  const requiredPermissions = PERMISSION_DEPENDENCIES[newPermission] || [];
  const updatedPermissions = [...currentPermissions];

  requiredPermissions.forEach((required) => {
    if (!updatedPermissions.includes(required)) {
      updatedPermissions.push(required);
    }
  });

  if (!updatedPermissions.includes(newPermission)) {
    updatedPermissions.push(newPermission);
  }

  return updatedPermissions;
};

export const getDependentPermissions = (currentPermissions, permissionToRemove) => {
  const dependents = [];

  currentPermissions.forEach((permission) => {
    const requiredPermissions = PERMISSION_DEPENDENCIES[permission] || [];
    if (requiredPermissions.includes(permissionToRemove)) {
      dependents.push(permission);
    }
  });

  return dependents;
};

export const canRemovePermission = (currentPermissions, permissionToRemove) => {
  const affectedPermissions = getDependentPermissions(
    currentPermissions,
    permissionToRemove
  );

  return {
    canRemove: affectedPermissions.length === 0,
    affectedPermissions,
    affectedLabels: affectedPermissions.map((p) => PERMISSION_LABELS[p] || p),
  };
};

export default {
  PERMISSION_DEPENDENCIES,
  PERMISSION_LABELS,
  validatePermissionDependencies,
  generateDependencyErrorMessage,
  autoAddDependencies,
  getDependentPermissions,
  canRemovePermission,
};
