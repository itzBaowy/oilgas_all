import { Key, Mail } from "lucide-react";
import AuthTextField from "../../components/common/AuthTextField";
import * as S from "./styles/Auth.styled";
import Logo from "/OilRigLogo.png";
import { useNavigate } from "react-router-dom";
import GGButton from "../../components/common/GGButton";
import { useFormik } from "formik";
import { signInSchema } from "../../validation/AuthValidation";
import { useLogin } from "../../hooks/AuthHooks/useLogin";
import VerticalLoading from "../../components/common/VerticalLoading";
import { useNotification } from "../../components/common/NotificationStack";
import { AUTH_MESSAGES } from "../../messages/toastConstants";
import { useGoogleLoginListener } from "../../hooks/AuthHooks/useGoogleLoginListener";
import { handleLoginGoogle } from "./GGLoginCallback";
import { AutoRedirect } from "../../routes/route";
import { TooltipCommon } from "@/components/common/Tooltip";
import { generateDeviceId } from "@/utils/AuthHelper";
import { useState } from "react";
import LoginWithOtp from "./LoginWithOTP";

import confetti from 'canvas-confetti';

export default function SignInPage() {
  const { loading, login } = useLogin();
  const [requireOtp, setRequireOtp] = useState(false);
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotification();
  const isLocalHost = window.location.hostname.includes("localhost");
  const deviceId = generateDeviceId();

  useGoogleLoginListener();

  const fireFireworks = () => {
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

    const randomInRange = (min, max) => Math.random() * (max - min) + min;

    const interval = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250);
  };

  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
      deviceId: deviceId,
    },
    validationSchema: signInSchema,
    onSubmit: async (values) => {
      try {
        const res = await login(values);

        if (res.requireOtp) {
          setRequireOtp(true);
          showSuccess("OTP Sent", res.message);
          return;
        }

        fireFireworks();

        showSuccess(
          "Success!", 
          "You have successfully logged in!"
        );

        setTimeout(() => {
          navigate(AutoRedirect(res.role?.name));
        }, 1500);

      } catch (err) {
        const errorMessage =
          err?.response?.data?.message ||
          AUTH_MESSAGES.LOGIN.INVALID_CREDENTIALS.message;
        showError(AUTH_MESSAGES.LOGIN.INVALID_CREDENTIALS.title, errorMessage);
      }
    },
  });

  if (requireOtp) {
    return (
      <LoginWithOtp
        setRequireOtp={setRequireOtp}
        email={formik.values.email}
        deviceId={deviceId}
      />
    );
  }

  return (
    <S.Container>
      <S.AuthStyledWrapper>
        <S.LogoWrapper>
          <img src={Logo} alt="Logo" />
        </S.LogoWrapper>
        <S.Title>Welcome Back</S.Title>
        <S.Text>Sign in to continue your journey with us</S.Text>
        <S.Form onSubmit={formik.handleSubmit}>
          <AuthTextField
            icon={<Mail color="#686868" />}
            placeHolder={"Enter your email"}
            label={"Email"}
            name="email"
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.email && formik.errors.email}
            fieldPass={false}
          />
          <AuthTextField
            icon={<Key color="#686868" />}
            placeHolder={"Enter your password"}
            label={"Password"}
            name="password"
            value={formik.values.password}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.password && formik.errors.password}
            fieldPass={true}
          />
          <S.Action>
            <S.Forgot onClick={() => navigate("/forgot-password")}>
              Forgot password?
            </S.Forgot>
          </S.Action>
          <S.ButtonWrapper>
            <S.Button $disabled={loading} disabled={loading} type="submit">
              {loading ? <VerticalLoading /> : "Log in"}
            </S.Button>
          </S.ButtonWrapper>
        </S.Form>

        <S.BreakWrapper>
          <hr />
          <span>OR</span>
        </S.BreakWrapper>

        <S.GGButtonWrapper>
          {isLocalHost ? (
            <TooltipCommon
              text={"Login with Google is only available for deploy version"}
            >
              <GGButton
                disabled={isLocalHost}
                text="Log in with Google"
                onClick={handleLoginGoogle}
              />
            </TooltipCommon>
          ) : (
            <GGButton text="Log in with Google" onClick={handleLoginGoogle} />
          )}
        </S.GGButtonWrapper>
      </S.AuthStyledWrapper>
    </S.Container>
  );
}