import { Mail } from "lucide-react";
import ResetIcon from "/lock_reset.png";
import { ArrowLeft } from "lucide-react";
import { ArrowRight } from "lucide-react";
import { useFormik } from "formik";
import * as S from "./styles/Auth.styled";
import AuthTextField from "../../components/common/AuthTextField";
import VerticalLoading from "../../components/common/VerticalLoading";
import { useNavigate } from "react-router-dom";
import { forgotPasswordSchema } from "../../validation/AuthValidation";
import { useSendOtp } from "../../hooks/AuthHooks/useSendOtp";
import { useNotification } from "../../components/common/NotificationStack";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const { error, loading, sendOtp } = useSendOtp();
  const { showSuccess, showError } = useNotification();

  const formik = useFormik({
    initialValues: {
      email: "",
    },
    validationSchema: forgotPasswordSchema,
    onSubmit: async (values) => {
      try {
        const response = await sendOtp(values.email);

        if (response.status === "success") {
          showSuccess("OTP Sent", "A reset OTP has been sent to your email.");
          navigate("/otp", {
            state: { email: values.email },
          });
        }
      } catch {
        showError("Error", error || "Failed to send OTP");
      }
    },
  });

  return (
    <S.Container>
      <S.AuthStyledWrapper>
        <S.IconWrapper>
          <img src={ResetIcon} alt="Reset Password" />
        </S.IconWrapper>

        <S.Title>Forgot Password</S.Title>

        <S.Text>
          Enter your registered email address below and <br />
          we’ll send you a link to reset your password.
        </S.Text>

        <S.Form onSubmit={formik.handleSubmit}>
          <AuthTextField
            icon={<Mail color="#686868" />}
            label="Email Address"
            placeHolder="name@gmail.com"
            name="email"
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.email && formik.errors.email}
          />

          <S.ButtonWrapper>
            <S.Button disabled={loading} type="submit">
              {loading ? (
                <VerticalLoading />
              ) : (
                <>
                  <span>Send Reset OTP</span>
                  <ArrowRight size={18} />
                </>
              )}
            </S.Button>
          </S.ButtonWrapper>
        </S.Form>

        <S.BackLink onClick={() => navigate("/login")}>
          <ArrowLeft size={16} />
          <span>Back to login</span>
        </S.BackLink>
      </S.AuthStyledWrapper>
    </S.Container>
  );
}
