import { useEffect } from "react";
import { useNavigate } from "react-router";
import { authCookie } from "../../utils/AuthCookie";
import { useNotification } from "../../components/common/NotificationStack";
import { AUTH_MESSAGES } from "../../messages/toastConstants";
import { useGetUserInfo } from "./useGetUserInfo";
import { useUserStore } from "../../store/UserStore";
import { AutoRedirect } from "../../routes/route";

//BẠN KHÔNG CÓ QUYỀN CHỈNH SỬA FILE NÀY - LIÊN HỆ LEADER NẾU CÓ VẤN ĐỀ
export const useGoogleLoginListener = () => {
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotification();
  const { getInfo } = useGetUserInfo();
  const setUser = useUserStore.getState().setUser;

  useEffect(() => {
    const handleMessage = async (event) => {
      if (event.origin !== window.location.origin) {
        console.warn("Unauthorized:", event.origin);
        return;
      }

      if (event.data?.type === "GOOGLE_LOGIN_SUCCESS") {
        const { accessToken, refreshToken } = event.data.payload;

        authCookie.setTokens({ accessToken, refreshToken });

        const res = await getInfo();

        setUser(res);

        showSuccess(
          AUTH_MESSAGES.LOGIN.SUCCESS.title,
          AUTH_MESSAGES.LOGIN.SUCCESS.message,
        );

        navigate(AutoRedirect(res.role?.name), { replace: true });
      }
    };

    window.addEventListener("message", handleMessage);

    return () => window.removeEventListener("message", handleMessage);
  }, [navigate, showSuccess, showError]);
};
