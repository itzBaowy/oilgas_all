// COLORS - Neon accent colors for Dark Mode
export const TOAST_COLORS = {
  success: "#10b981", // Emerald green
  error: "#ef4444", // Red
  warning: "#f59e0b", // Amber
  info: "#3b82f6", // Blue
};

// AUTHENTICATION MESSAGES
export const AUTH_MESSAGES = {
  // Login
  LOGIN: {
    SUCCESS: {
      title: "Login Successful",
      message: "Welcome back! You have been logged in successfully.",
    },
    INVALID_CREDENTIALS: {
      title: "Login Failed",
      message: "Invalid username or password. Please try again.",
    },
    ACCOUNT_LOCKED: {
      title: "Account Locked",
      message:
        "Your account has been locked due to multiple failed attempts. Please try again in 15 minutes.",
    },
    ACCOUNT_INACTIVE: {
      title: "Account Inactive",
      message:
        "Your account is inactive or disabled. Please contact an administrator.",
    },
    GG_SUCCESS: {
      title: "Login Google",
      message: "Welcome back! You have been logged in successfully.",
    },
    GG_FAIL: {
      title: "Login Failed",
      message: "Oops! Something went wrong with Google Login",
    },
  },

  // Logout
  LOGOUT: {
    SUCCESS: {
      title: "Logged Out",
      message: "You have been logged out successfully.",
    },
    FAILED: {
      title: "Logged Out Failed",
      message: "Failed to Log out! Try again",
    },
    SESSION_EXPIRED: {
      title: "Session Expired",
      message: "Your session has expired. Please log in again.",
    },
  },

  // Register
  REGISTER: {
    SUCCESS: {
      title: "Registration Successful",
      message: "Your account has been created successfully.",
    },
    EMAIL_EXISTS: {
      title: "Registration Failed",
      message:
        "This email is already registered. Please use a different email.",
    },
    VALIDATION_ERROR: {
      title: "Validation Error",
      message: "Please check your input and try again.",
    },
  },

  // Change Password
  CHANGE_PASSWORD: {
    SUCCESS: {
      title: "Password Changed",
      message: "Your password has been updated successfully.",
    },
    INCORRECT_CURRENT: {
      title: "Password Change Failed",
      message: "The current password you entered is incorrect.",
    },
    MISMATCH: {
      title: "Password Mismatch",
      message: "New password and confirm password do not match.",
    },
    WEAK_PASSWORD: {
      title: "Weak Password",
      message:
        "Password must be at least 8 characters with uppercase, lowercase, and numbers.",
    },
  },

  // Forgot Password
  FORGOT_PASSWORD: {
    SUCCESS: {
      title: "Email Sent",
      message:
        "If the email is registered, password reset instructions have been sent.",
    },
    ERROR: {
      title: "Request Failed",
      message: "Unable to process your request. Please try again later.",
    },
  },

  // Two-Factor Authentication (2FA)
  TWO_FACTOR: {
    CODE_SENT: {
      title: "Verification Code Sent",
      message: "A verification code has been sent to your registered device.",
    },
    VERIFIED: {
      title: "Verification Successful",
      message: "Two-factor authentication completed successfully.",
    },
    INVALID_CODE: {
      title: "Invalid Code",
      message: "The verification code you entered is incorrect or expired.",
    },
    ENABLED: {
      title: "2FA Enabled",
      message: "Two-factor authentication has been enabled for your account.",
    },
    DISABLED: {
      title: "2FA Disabled",
      message: "Two-factor authentication has been disabled for your account.",
    },
  },

  // Avatar Update
  AVATAR_UPDATE: {
    SUCCESS: {
      title: "Update Successful",
      message: "Your avatar has been updated successfully!",
    },
    ERROR: {
      title: "Update Failed",
      message: "Unable to update avatar. Please try again.",
    },
    INVALID_FILE: {
      title: "Invalid File",
      message: "Please select an image file in JPG, PNG, or GIF format.",
    },
    FILE_TOO_LARGE: {
      title: "File Too Large",
      message: "File size must not exceed 5MB.",
    },
  },
};

// GENERIC MESSAGES
export const GENERIC_MESSAGES = {
  NETWORK_ERROR: {
    title: "Network Error",
    message: "Unable to connect to the server. Please check your connection.",
  },
  SERVER_ERROR: {
    title: "Server Error",
    message: "Something went wrong. Please try again later.",
  },
  UNAUTHORIZED: {
    title: "Unauthorized",
    message: "You are not authorized to perform this action.",
  },
};

// DELETE CONFIRMATION MESSAGES (Danger Theme - Red)
export const DELETE_MESSAGES = {
  WAREHOUSE: {
    title: "Delete Warehouse",
    warningTitle: "Warning",
    message:
      "Are you sure you want to delete this warehouse? This action cannot be undone and will remove all associated inventory records.",
    confirmButton: "Delete Warehouse",
    cancelButton: "Cancel",
    theme: "danger",
  },
  PRODUCT: {
    title: "Delete Product",
    warningTitle: "Warning",
    message:
      "Are you sure you want to delete this product? This action cannot be undone and will remove all associated data.",
    confirmButton: "Delete Product",
    cancelButton: "Cancel",
    theme: "danger",
  },
  USER: {
    title: "Delete User",
    warningTitle: "Warning",
    message:
      "Are you sure you want to delete this user? This action cannot be undone and will remove all user data.",
    confirmButton: "Delete User",
    cancelButton: "Cancel",
    theme: "danger",
  },
};

// CONFIRM ACTION MESSAGES (Success Theme - Green)
export const CONFIRM_MESSAGES = {
  SUBMIT_REPORT: {
    title: "Submit Report",
    warningTitle: "Confirm Submission",
    message:
      "Are you sure you want to submit this report? Once submitted, it cannot be edited.",
    confirmButton: "Submit Report",
    cancelButton: "Cancel",
    theme: "success",
  },
};

// EQUIPMENT MESSAGES
export const EQUIPMENT_MESSAGES = {
  // List
  LIST: {
    EMPTY: {
      title: "No Equipment Found",
      message: "No equipment matches your search criteria.",
    },
    LOAD_ERROR: {
      title: "Load Failed",
      message: "Unable to load equipment list. Please try again.",
    },
  },

  // Create
  CREATE: {
    SUCCESS: {
      title: "Equipment Created",
      message: "New equipment has been added successfully.",
    },
    ERROR: {
      title: "Creation Failed",
      message: "Unable to create equipment. Please check your input.",
    },
    SERIAL_EXISTS: {
      title: "Duplicate Serial Number",
      message:
        "This serial number already exists. Please use a unique serial number.",
    },
  },

  // Update
  UPDATE: {
    SUCCESS: {
      title: "Equipment Updated",
      message: "Equipment information has been updated successfully.",
    },
    ERROR: {
      title: "Update Failed",
      message: "Unable to update equipment. Please try again.",
    },
    NOT_FOUND: {
      title: "Equipment Not Found",
      message: "The equipment you are trying to update does not exist.",
    },
  },

  // Delete
  DELETE: {
    TITLE: "Delete Equipment",
    CONFIRM:
      "Are you sure you want to delete this equipment? This action cannot be undone.",
    SUCCESS: {
      title: "Equipment Deleted",
      message: "Equipment has been removed successfully.",
    },
    ERROR: {
      title: "Deletion Failed",
      message: "Unable to delete equipment. Please try again.",
    },
    NOT_FOUND: {
      title: "Equipment Not Found",
      message: "The equipment you are trying to delete does not exist.",
    },
  },

  // View Details
  DETAILS: {
    LOAD_ERROR: {
      title: "Load Failed",
      message: "Unable to load equipment details. Please try again.",
    },
  },

  // Maintenance History (single equipment)
  MAINTENANCE: {
    LOAD_ERROR: {
      title: "Load Failed",
      message: "Unable to load maintenance history. Please try again.",
    },
  },

  // Assign Engineer
  ASSIGN: {
    SUCCESS: {
      title: "Engineer Assigned",
      message: "Engineer has been assigned to this equipment successfully.",
    },
    ERROR: {
      title: "Assignment Failed",
      message: "Unable to assign engineer. Please try again.",
    },
    ALREADY_ASSIGNED: {
      title: "Already Assigned",
      message: "This engineer is already assigned to this equipment.",
    },
    PRIMARY_EXISTS: {
      title: "Primary Already Assigned",
      message:
        "A Primary engineer is already assigned. Only one Primary is allowed per equipment.",
    },
    REMOVE_SUCCESS: {
      title: "Assignment Removed",
      message: "Engineer has been removed from this equipment.",
    },
    REMOVE_ERROR: {
      title: "Remove Failed",
      message: "Unable to remove engineer assignment. Please try again.",
    },
  },

  // Fault Simulator
  SIMULATE_FAULT: {
    INCIDENT_CREATED: {
      title: "Fault Simulation — Incidents Created",
      message: (count) => `${count} incident(s) were created. The linked Instrument is now in Maintenance.`,
    },
    NO_VIOLATION: {
      title: "Fault Simulation — No Violations",
      message: "Sensor readings stored. No thresholds exceeded — no incidents created.",
    },
    ERROR: {
      title: "Simulation Failed",
      message: "Unable to run the fault simulation. Please try again.",
    },
  },
};

// MAINTENANCE HISTORY MESSAGES
export const MAINTENANCE_MESSAGES = {
  // List
  LIST: {
    EMPTY: {
      title: "No Maintenance Records",
      message: "No maintenance history matches your search criteria.",
    },
    LOAD_ERROR: {
      title: "Load Failed",
      message: "Unable to load maintenance history. Please try again.",
    },
  },

  // Export
  EXPORT: {
    SUCCESS: {
      title: "Export Successful",
      message: "Maintenance history has been exported successfully.",
    },
    ERROR: {
      title: "Export Failed",
      message: "Unable to export maintenance history. Please try again.",
    },
  },

  // Schedule Maintenance
  SCHEDULE: {
    SUCCESS: {
      title: "Maintenance Scheduled",
      message: "Maintenance has been scheduled successfully.",
    },
    ERROR: {
      title: "Schedule Failed",
      message: "Unable to schedule maintenance. Please try again.",
    },
    VALIDATION: {
      REQUIRED_TYPE: "Maintenance type is required",
      REQUIRED_DATE: "Scheduled date is required",
      REQUIRED_ENGINEER: "Responsible engineer is required",
      DATE_PAST: "Scheduled date must be today or in the future",
    },
  },

  // Status Update
  STATUS_UPDATE: {
    SUCCESS: {
      title: "Status Updated",
      message: "Maintenance status has been updated successfully.",
    },
    ERROR: {
      title: "Update Failed",
      message: "Unable to update maintenance status. Please try again.",
    },
  },
};

// EQUIPMENT CONSTANTS (Thresholds, Dropdown Options)
export const EQUIPMENT_CONSTANTS = {
  STATUSES: {
    ACTIVE: "Active",
    INACTIVE: "Inactive",
    MAINTENANCE: "Maintenance",
  },

  TYPES: [
    "Pump",
    "Valve",
    "Sensor",
    "Compressor",
    "Heat Exchanger",
    "Motor",
    "Generator",
  ],

  STATUS_COLORS: {
    Active: "#10b981", // Green
    Inactive: "#6b7280", // Gray
    Maintenance: "#f59e0b", // Amber
  },

  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 10,
    LIMIT_OPTIONS: [5, 10, 20, 50],
  },

  ASSIGNMENT_ROLES: ["Primary", "Support"],
};

// WAREHOUSE INVENTORY MESSAGES
export const WAREHOUSE_MESSAGES = {
  // List
  LIST: {
    EMPTY: {
      title: "No Warehouses Found",
      message: "No warehouses match your search criteria.",
    },
    LOAD_ERROR: {
      title: "Load Failed",
      message: "Unable to load warehouse list. Please try again.",
    },
    LOAD_SUCCESS: {
      title: "Warehouses Loaded",
      message: "Warehouse list has been loaded successfully.",
    },
  },

  // Create
  CREATE: {
    SUCCESS: {
      title: "Warehouse Created",
      message: "New warehouse has been added successfully.",
    },
    ERROR: {
      title: "Creation Failed",
      message: "Unable to create warehouse. Please check your input.",
    },
    VALIDATION_ERROR: {
      title: "Validation Error",
      message: "Please fill in all required fields correctly.",
    },
  },

  // Update
  UPDATE: {
    SUCCESS: {
      title: "Warehouse Updated",
      message: "Warehouse information has been updated successfully.",
    },
    ERROR: {
      title: "Update Failed",
      message: "Unable to update warehouse. Please try again.",
    },
    NOT_FOUND: {
      title: "Warehouse Not Found",
      message: "The warehouse you are trying to update does not exist.",
    },
  },

  // Delete
  DELETE: {
    TITLE: "Delete Warehouse",
    CONFIRM:
      "Are you sure you want to delete this warehouse? This action cannot be undone and will remove all associated inventory records.",
    SUCCESS: {
      title: "Warehouse Deleted",
      message: "Warehouse has been removed successfully.",
    },
    ERROR: {
      title: "Deletion Failed",
      message: "Unable to delete warehouse. Please try again.",
    },
    NOT_FOUND: {
      title: "Warehouse Not Found",
      message: "The warehouse you are trying to delete does not exist.",
    },
    HAS_INVENTORY: {
      title: "Cannot Delete",
      message:
        "This warehouse has active inventory. Please remove all inventory first.",
    },
  },

  // View Details
  DETAILS: {
    LOAD_ERROR: {
      title: "Load Failed",
      message: "Unable to load warehouse details. Please try again.",
    },
  },

  // Receive Inventory
  RECEIVE: {
    SUCCESS: {
      title: "Inventory Received",
      message:
        "Inventory has been received and added to warehouse successfully.",
    },
    ERROR: {
      title: "Receive Failed",
      message:
        "Unable to receive inventory. Please check your input and try again.",
    },
    VERIFICATION_REQUIRED: {
      title: "Verification Required",
      message:
        "Inventory does not match expected values. Please verify the details before proceeding.",
    },
    VALIDATION_ERROR: {
      title: "Validation Error",
      message: "Please check all required fields and try again.",
    },
  },

  // Dispatch Inventory
  DISPATCH: {
    SUCCESS: {
      title: "Inventory Dispatched",
      message: "Inventory has been dispatched successfully.",
    },
    ERROR: {
      title: "Dispatch Failed",
      message: "Unable to dispatch inventory. Please try again.",
    },
    INSUFFICIENT_STOCK: {
      title: "Insufficient Inventory",
      message:
        "Insufficient inventory available. Please check the quantity and try again.",
    },
    VALIDATION_ERROR: {
      title: "Validation Error",
      message: "Please check all required fields and try again.",
    },
  },

  // Export
  EXPORT: {
    SUCCESS: {
      title: "Export Successful",
      message: "Warehouse data has been exported successfully.",
    },
    ERROR: {
      title: "Export Failed",
      message: "Unable to export warehouse data. Please try again.",
    },
  },

  // Filters
  FILTER: {
    APPLIED: {
      title: "Filters Applied",
      message: "Warehouse list filtered successfully.",
    },
    CLEARED: {
      title: "Filters Cleared",
      message: "All filters have been cleared.",
    },
  },
};

// AUDIT LOG MESSAGES
export const AUDIT_LOG_MESSAGES = {
  // List
  LIST: {
    EMPTY: {
      title: "No Logs Found",
      message: "No audit logs match your search criteria.",
    },
    LOAD_ERROR: {
      title: "Load Failed",
      message: "Unable to load audit logs. Please try again.",
    },
  },

  // Fetch
  FETCH: {
    SUCCESS: {
      title: "Logs Loaded",
      message: "Audit logs loaded successfully.",
    },
    ERROR: {
      title: "Fetch Failed",
      message: "Failed to load audit logs. Please try again.",
    },
  },

  // Filter
  FILTER: {
    APPLIED: {
      title: "Filters Applied",
      message: "Audit logs filtered successfully.",
    },
    CLEARED: {
      title: "Filters Cleared",
      message: "All filters have been cleared.",
    },
  },
};

// API LOG MESSAGES (System API Call Monitoring)
export const API_LOG_MESSAGES = {
  // List
  LIST: {
    EMPTY: {
      title: "No API Logs Found",
      message: "No API logs match your search criteria.",
    },
    LOAD_ERROR: {
      title: "Load Failed",
      message: "Unable to load API logs. Please try again.",
    },
  },

  // Fetch
  FETCH: {
    SUCCESS: {
      title: "API Logs Loaded",
      message: "API logs loaded successfully.",
    },
    ERROR: {
      title: "Fetch Failed",
      message: "Failed to load API logs. Please try again.",
    },
  },

  // Filter
  FILTER: {
    APPLIED: {
      title: "Filters Applied",
      message: "API logs filtered successfully.",
    },
    CLEARED: {
      title: "Filters Cleared",
      message: "All filters have been cleared.",
    },
  },

  // Export
  EXPORT: {
    SUCCESS: {
      title: "Export Successful",
      message: "API logs have been exported successfully.",
    },
    ERROR: {
      title: "Export Failed",
      message: "Unable to export API logs. Please try again.",
    },
  },
};

// INSTRUMENT MESSAGES
export const INSTRUMENT_MESSAGES = {
  // List
  LIST: {
    EMPTY: {
      title: "No Instruments Found",
      message: "No instruments match your search criteria.",
    },
    LOAD_ERROR: {
      title: "Load Failed",
      message: "Unable to load instrument list. Please try again.",
    },
  },

  // Create
  CREATE: {
    SUCCESS: {
      title: "Instrument Created",
      message: "New instrument has been added successfully.",
    },
    ERROR: {
      title: "Creation Failed",
      message: "Unable to create instrument. Please check your input.",
    },
    CODE_EXISTS: {
      title: "Duplicate Code",
      message: "This instrument code already exists. Please use a unique code.",
    },
  },

  // Update
  UPDATE: {
    SUCCESS: {
      title: "Instrument Updated",
      message: "Instrument information has been updated successfully.",
    },
    ERROR: {
      title: "Update Failed",
      message: "Unable to update instrument. Please try again.",
    },
    NOT_FOUND: {
      title: "Instrument Not Found",
      message: "The instrument you are trying to update does not exist.",
    },
    RESTRICTED: {
      title: "Update Restricted",
      message: "Cannot update instrument during active incident.",
    },
  },

  // Decommission
  DECOMMISSION: {
    TITLE: "Decommission Instrument",
    CONFIRM:
      "Are you sure you want to decommission this platform? The instrument will be marked as no longer operational. All historical data will be preserved.",
    SUCCESS: {
      title: "Instrument Decommissioned",
      message: "Instrument has been decommissioned successfully.",
    },
    ERROR: {
      title: "Decommission Failed",
      message: "Unable to decommission instrument. Please try again.",
    },
    NOT_FOUND: {
      title: "Instrument Not Found",
      message: "The instrument you are trying to decommission does not exist.",
    },
    HAS_INCIDENT: {
      title: "Warning",
      message:
        "This instrument has active incidents. Please review before decommissioning.",
    },
  },

  // View Details
  DETAILS: {
    LOAD_ERROR: {
      title: "Load Failed",
      message: "Unable to load instrument details. Please try again.",
    },
  },

  // Assign Engineer
  ASSIGN: {
    SUCCESS: {
      title: "Engineer Assigned",
      message: "Engineer has been assigned to this instrument successfully.",
    },
    ERROR: {
      title: "Assignment Failed",
      message: "Unable to assign engineer. Please try again.",
    },
    ALREADY_ASSIGNED: {
      title: "Already Assigned",
      message: "This engineer is already assigned to this instrument.",
    },
    PRIMARY_EXISTS: {
      title: "Primary Already Assigned",
      message:
        "A Primary engineer is already assigned. Only one Primary is allowed per instrument.",
    },
    REMOVE_SUCCESS: {
      title: "Assignment Removed",
      message: "Engineer has been removed from this instrument.",
    },
    REMOVE_ERROR: {
      title: "Remove Failed",
      message: "Unable to remove engineer assignment. Please try again.",
    },
  },

  // Filter
  FILTER: {
    APPLIED: {
      title: "Filters Applied",
      message: "Instrument list has been filtered.",
    },
    CLEARED: {
      title: "Filters Cleared",
      message: "All filters have been reset.",
    },
  },
};

// INSTRUMENT MAINTENANCE MESSAGES
export const INSTRUMENT_MAINTENANCE_MESSAGES = {
  // List
  LIST: {
    EMPTY: {
      title: "No Maintenance Records",
      message: "No maintenance history found for instruments.",
    },
    LOAD_ERROR: {
      title: "Load Failed",
      message:
        "Unable to load instrument maintenance history. Please try again.",
    },
  },

  // Export
  EXPORT: {
    SUCCESS: {
      title: "Export Successful",
      message: "Instrument maintenance history has been exported successfully.",
    },
    ERROR: {
      title: "Export Failed",
      message: "Unable to export maintenance history. Please try again.",
    },
  },

  // Filter
  FILTER: {
    APPLIED: {
      title: "Filters Applied",
      message: "Maintenance history has been filtered.",
    },
    CLEARED: {
      title: "Filters Cleared",
      message: "All filters have been reset.",
    },
  },
};

// INSTRUMENT CONSTANTS (Dropdown Options, Thresholds)
export const INSTRUMENT_CONSTANTS = {
  TYPES: [
    "Offshore Platform",
    "Onshore Rig",
    "FPSO",
    "Jack-up Rig",
    "Semi-submersible",
  ],
  STATUSES: ["Active", "Inactive", "Maintenance", "Decommissioned"],
  ASSIGNMENT_ROLES: ["Primary", "Support"],

  STATUS_COLORS: {
    ACTIVE: "success",
    INACTIVE: "default",
    MAINTENANCE: "warning",
    DECOMMISSIONED: "danger",
    // Hex colors for styled-components
    Active: "#10b981", // Green
    Inactive: "#6b7280", // Gray
    Maintenance: "#f59e0b", // Amber
    Decommissioned: "#ef4444", // Red
  },

  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 9,
    LIMIT_OPTIONS: [6, 9, 12, 18],
  },
};

// USER MESSAGES
export const USER_MESSAGES = {
  // List
  LIST: {
    EMPTY: {
      title: "No Users Found",
      message: "No users match your search criteria.",
    },
    LOAD_ERROR: {
      title: "Load Failed",
      message: "Unable to load user list. Please try again.",
    },
  },

  // Create
  CREATE: {
    SUCCESS: {
      title: "User Created",
      message: "New user has been added successfully.",
    },
    ERROR: {
      title: "Creation Failed",
      message: "Unable to create user. Please check your input.",
    },
    EMAIL_EXISTS: {
      title: "Email Already Exists",
      message:
        "This email is already registered. Please use a different email.",
    },
  },

  // Update
  UPDATE: {
    SUCCESS: {
      title: "User Updated",
      message: "User information has been updated successfully.",
    },
    ERROR: {
      title: "Update Failed",
      message: "Unable to update user. Please try again.",
    },
    NOT_FOUND: {
      title: "User Not Found",
      message: "The user you are trying to update does not exist.",
    },
  },

  // Delete
  DELETE: {
    TITLE: "Delete User",
    CONFIRM:
      "Are you sure you want to delete this user? This action cannot be undone.",
    SUCCESS: {
      title: "User Deleted",
      message: "User has been removed successfully.",
    },
    ERROR: {
      title: "Deletion Failed",
      message: "Unable to delete user. Please try again.",
    },
    NOT_FOUND: {
      title: "User Not Found",
      message: "The user you are trying to delete does not exist.",
    },
  },

  // View Details
  DETAILS: {
    LOAD_ERROR: {
      title: "Load Failed",
      message: "Unable to load user details. Please try again.",
    },
  },

  // Status Change
  STATUS: {
    SUCCESS: {
      title: "Status Updated",
      message: "User status has been changed successfully.",
    },
    ERROR: {
      title: "Status Update Failed",
      message: "Unable to update user status. Please try again.",
    },
  },
};

// USER CONSTANTS
export const USER_CONSTANTS = {
  STATUSES: {
    ACTIVE: "ACTIVE",
    INACTIVE: "INACTIVE",
  },

  STATUS_COLORS: {
    ACTIVE: "#10b981", // Green
    INACTIVE: "#6b7280", // Gray
  },

  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 10,
    LIMIT_OPTIONS: [5, 10, 20, 50],
  },
};

// ROLE MESSAGES
export const ROLE_MESSAGES = {
  // List & Fetch
  LIST: {
    LOAD_SUCCESS: {
      title: "Roles Loaded",
      message: "Role list has been loaded successfully.",
    },
    LOAD_ERROR: {
      title: "Load Failed",
      message: "Unable to load roles. Please try again.",
    },
    EMPTY: {
      title: "No Roles",
      message: "No roles found in the system.",
    },
  },

  // Create
  CREATE: {
    SUCCESS: {
      title: "Role Created",
      message: "New role has been created successfully.",
    },
    ERROR: {
      title: "Create Failed",
      message:
        "Unable to create role. Please check the information and try again.",
    },
    DUPLICATE_NAME: {
      title: "Duplicate Role Name",
      message: "A role with this name already exists.",
    },
    VALIDATION_ERROR: {
      title: "Validation Error",
      message: "Please fill in all required fields correctly.",
    },
  },

  // Update
  UPDATE: {
    SUCCESS: {
      title: "Role Updated",
      message: "Role information has been updated successfully.",
    },
    ERROR: {
      title: "Update Failed",
      message: "Unable to update role. Please try again.",
    },
    NO_CHANGES: {
      title: "No Changes",
      message: "No changes were made to the role.",
    },
  },

  // Delete
  DELETE: {
    SUCCESS: {
      title: "Role Deleted",
      message: "Role has been deleted successfully.",
    },
    ERROR: {
      title: "Delete Failed",
      message: "Unable to delete role. Please try again.",
    },
    CONFIRM: {
      title: "Confirm Deletion",
      message:
        "Are you sure you want to delete this role? This action cannot be undone.",
    },
    HAS_USERS: {
      title: "Cannot Delete",
      message: "This role is assigned to users and cannot be deleted.",
    },
    PROTECTED: {
      title: "Protected Role",
      message: "This role is protected and cannot be deleted.",
    },
  },

  // Permissions
  PERMISSIONS: {
    UPDATE_SUCCESS: {
      title: "Permissions Updated",
      message: "Role permissions have been updated successfully.",
    },
    UPDATE_ERROR: {
      title: "Update Failed",
      message: "Unable to update permissions. Please try again.",
    },
    ADD_SUCCESS: {
      title: "Permissions Added",
      message: "Permissions have been added to the role.",
    },
    REMOVE_SUCCESS: {
      title: "Permissions Removed",
      message: "Permissions have been removed from the role.",
    },
    NONE_SELECTED: {
      title: "No Permissions",
      message: "Please select at least one permission for this role.",
    },
  },

  // Validation
  VALIDATION: {
    NAME_REQUIRED: {
      title: "Name Required",
      message: "Role name is required.",
    },
    NAME_TOO_SHORT: {
      title: "Name Too Short",
      message: "Role name must be at least 3 characters.",
    },
    NAME_TOO_LONG: {
      title: "Name Too Long",
      message: "Role name cannot exceed 50 characters.",
    },
    INVALID_CHARACTERS: {
      title: "Invalid Characters",
      message: "Role name contains invalid characters.",
    },
  },
};

// THRESHOLD SETTINGS MESSAGES (System Config)
export const THRESHOLD_MESSAGES = {
  UPDATE: {
    SUCCESS: {
      title: "Configuration Saved",
      message:
        "Threshold settings updated successfully. Changes are now active.",
    },
    ERROR: {
      title: "Save Failed",
      message: "Failed to save configuration. Please try again.",
    },
  },
  RESET: {
    SUCCESS: {
      title: "Configuration Reset",
      message: "Threshold settings have been restored to defaults.",
    },
    ERROR: {
      title: "Reset Failed",
      message: "Failed to reset configuration. Please try again.",
    },
    CONFIRM: {
      title: "Reset to Defaults",
      warningTitle: "Confirm Reset",
      message:
        "Are you sure you want to reset all threshold settings to factory defaults? This will overwrite your current configuration.",
      confirmButton: "Reset to Defaults",
      cancelButton: "Cancel",
      theme: "warning",
    },
  },
};

// INCIDENT MANAGEMENT MESSAGES
export const INCIDENT_MESSAGES = {
  LIST: {
    EMPTY: {
      title: "No Incidents Found",
      message: "No incidents match your search criteria.",
    },
    LOAD_ERROR: {
      title: "Load Failed",
      message: "Unable to load incident list. Please try again.",
    },
  },

  RESPOND: {
    SUCCESS: {
      title: "Response Submitted",
      message: "Incident response has been recorded successfully.",
    },
    ERROR: {
      title: "Response Failed",
      message: "Unable to submit response. Please try again.",
    },
    VALIDATION_ERROR: {
      title: "Validation Error",
      message: "Please provide the action taken before submitting.",
    },
  },

  ACKNOWLEDGE: {
    SUCCESS: {
      title: "Alert Acknowledged",
      message: "The incident has been marked as acknowledged.",
    },
    ERROR: {
      title: "Acknowledge Failed",
      message: "Unable to acknowledge the incident. Please try again.",
    },
  },

  MANUAL_REPORT: {
    SUCCESS: {
      title: "Fault Reported",
      message:
        "Manual incident created. Redirecting to Action Approval for review.",
    },
    ERROR: {
      title: "Report Failed",
      message: "Unable to submit the fault report. Please try again.",
    },
  },

  ASSIGN_ENGINEER: {
    SUCCESS: {
      title: "Engineer Assigned",
      message: "Engineer has been assigned to handle this incident.",
    },
    ERROR: {
      title: "Assignment Failed",
      message: "Unable to assign engineer. Please try again.",
    },
  },

  LOCKDOWN: {
    UPDATE_BLOCKED: {
      title: "Update Blocked",
      message: "Cannot update instrument during an active incident.",
    },
  },

  ALERT: {
    TRIGGERED: {
      title: "⚠️ Alert Triggered",
      message:
        "Abnormal readings detected. New incident created automatically.",
    },
    PRESSURE_HIGH: {
      title: "🔴 High Pressure Alert",
      message: "Pressure exceeds safe threshold (120 psi).",
    },
    TEMP_HIGH: {
      title: "🔴 High Temperature Alert",
      message: "Temperature exceeds safe threshold (90°C).",
    },
  },

  FILTER: {
    APPLIED: {
      title: "Filters Applied",
      message: "Incident list filtered successfully.",
    },
    CLEARED: {
      title: "Filters Cleared",
      message: "All filters have been cleared.",
    },
  },
};

// SIMULATOR MESSAGES
export const SIMULATOR_MESSAGES = {
  PUMP: {
    SUCCESS: {
      title: "✅ Pump Successful",
      message: "Oil pumped into tank successfully.",
    },
    THRESHOLD_VIOLATED: {
      title: "🚨 Threshold Alert!",
      message: "Sensor readings exceeded thresholds. Incidents have been created.",
    },
    TANK_FULL: {
      title: "🛢️ Tank Full",
      message: "Oil tank is at capacity. Dispatch oil to warehouse first.",
    },
    ERROR: {
      title: "Pump Failed",
      message: "Failed to simulate pump action. Please try again.",
    },
  },
  INCIDENT: {
    CREATED: {
      title: "⚠️ New Incident Created",
      message: "Threshold exceeded — incident has been created and assigned for review.",
    },
  },
  TANK_UPDATE: {
    SYNCED: {
      title: "Tank Synced",
      message: "Instrument oil tank updated in real time.",
    },
  },
};

// MY TASKS (Engineer) MESSAGES
export const MY_TASKS_MESSAGES = {
  LIST: {
    EMPTY: {
      title: "No Tasks Found",
      message: "No tasks match your current filter criteria.",
    },
    LOAD_ERROR: {
      title: "Load Failed",
      message: "Unable to load task list. Please try again.",
    },
  },
  REPAIR: {
    START_SUCCESS: {
      title: "Repair Started",
      message: "You have successfully started the repair process.",
    },
    START_ERROR: {
      title: "Repair Failed",
      message: "Unable to start repair. Please try again.",
    },
    SUBMIT_SUCCESS: {
      title: "Repair Submitted",
      message: "Repair report has been submitted successfully.",
    },
    SUBMIT_ERROR: {
      title: "Submission Failed",
      message: "Unable to submit repair report. Please try again.",
    },
  },
  VALIDATION: {
    ROOT_CAUSE_REQUIRED: {
      title: "Validation Error",
      message: "Please select or enter a root cause before starting repair.",
    },
  },
};
