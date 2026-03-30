import { LoginWithOtp } from "@/services/Auth/AuthService";
import { authCookie } from "@/utils/AuthCookie";
import { useState } from "react";
import { useGetUserInfo } from "./useGetUserInfo";
import { useUserStore } from "@/store/UserStore";

export const useLoginWithOtp = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { getInfo } = useGetUserInfo();
  const setUser = useUserStore.getState().setUser;

  const loginWithOtp = async (email, deviceId, otp) => {
    setLoading(true);
    setError(null);

    try {
      const response = await LoginWithOtp({ email, deviceId, otp });

      const { accessToken, refreshToken } = response.data.data;
      authCookie.setTokens({ accessToken, refreshToken });

      const user = await getInfo();

      setUser(user);

      return user;
    } catch (error) {
      const message = error.response.data.message;
      setError(message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return { loading, error, loginWithOtp };
};
