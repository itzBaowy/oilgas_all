import api from "../../configs/axiosConfig";

//Login
export const LoginService = (payload) => {
  return api.post("/api/auth/login", payload);
};

//Login with OTP
export const LoginWithOtp = (payload) => {
  return api.post("/api/auth/verify-device-otp", payload);
};

//Logout
export const LogOut = () => {
  return api.post("/api/auth/logout");
};

//Forgot Password
export const ForgotPasswordService = (payload) => {
  return api.post("/api/auth/forgot-password", payload);
};

//Reset Password
export const ResetPasswordService = (payload) => {
  return api.post("/api/auth/reset-password", payload);
};

//Change Password
export const ChangePasswordService = (payload) => {
  return api.post("/api/auth/change-password", payload);
};

//Recent Login Activity
export const RecentLoginActivityService = () => {
  return api.get("/api/auth/get-login-history");
};
