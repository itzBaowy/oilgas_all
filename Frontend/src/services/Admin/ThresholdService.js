import api from "../../configs/axiosConfig";

export const getThresholdService = () => {
  return api.get("/api/system-config");
};

export const updateThresholdService = (config) => {
  return api.put("/api/system-config", config);
};

export const resetThresholdService = () => {
  return api.post("/api/system-config/reset");
};

export const scanViolationsService = () => {
  return api.get("/api/system-config/scan");
};

export const getLockoutPolicyService = () => {
  return api.get("/api/system-config/lockout-policy");
};

export const updateLockoutPolicyService = (policy) => {
  return api.put("/api/system-config/lockout-policy", policy);
};

export const getPasswordExpiryPolicyService = () => {
  return api.get("/api/system-config/password-expiry-policy");
};

export const updatePasswordExpiryPolicyService = (policy) => {
  return api.put("/api/system-config/password-expiry-policy", policy);
};

export const getAutoDeactivationPolicyService = () => {
  return api.get("/api/system-config/auto-deactivation-policy");
};

export const updateAutoDeactivationPolicyService = (policy) => {
  return api.put("/api/system-config/auto-deactivation-policy", policy);
};

export const getSessionTimeoutPolicyService = () => {
  return api.get("/api/system-config/session-timeout-policy");
};

export const updateSessionTimeoutPolicyService = (policy) => {
  return api.put("/api/system-config/session-timeout-policy", policy);
};
