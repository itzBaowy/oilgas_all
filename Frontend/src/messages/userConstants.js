// src/messages/userConstants.js
export const USER_MESSAGES = {
  CREATE: {
    SUCCESS: { title: "Success", message: "Create user successfully" },
    ERROR: { title: "Creation Failed", message: "Failed to create user" },
  },
  UPDATE: {
    SUCCESS: { title: "Success", message: "Update user successfully" },
    ERROR: { title: "Update Failed", message: "Failed to update user" },
  },
  DELETE: {
    SUCCESS: { title: "Success", message: "Delete user successfully" },
    ERROR: { title: "Deletion Failed", message: "Failed to delete user" },
  },
  LIST: {
    LOAD_ERROR: { title: "Error", message: "Failed to load users" },
    EMPTY: { title: "No Users", message: "No users found matching your criteria" },
  }
};