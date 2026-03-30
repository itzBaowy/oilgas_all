import { ArrowLeft, Check, Eye, EyeOff, Key } from "lucide-react";
import * as S from "./styles/Auth.styled";
import AuthTextField from "../../components/common/AuthTextField";
import { useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { useFormik } from "formik";
import { changePasswordSchema } from "../../validation/AuthValidation";
import { useNotification } from "../../components/common/NotificationStack";
import { useResetPassword } from "../../hooks/AuthHooks/useResetPassword";
import { ConditionalPopover } from "@/components/ConditionalPopover";
import PasswordRule from "./PasswordRule";

export default function OTPForm() {
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const { showSuccess, showError } = useNotification();
  const { error, loading, resetPassword } = useResetPassword();

  // email truyền từ Forgot Password
  const email = location.state?.email;

  const [seconds, setSeconds] = useState(59);

  // countdown resend
  useEffect(() => {
    if (seconds === 0) return;
    const timer = setInterval(() => {
      setSeconds((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [seconds]);

  // nhập số + auto next
  const handleChange = (value, index) => {
    if (!/^\d?$/.test(value)) return;

    const chars = formik.values.otp.padEnd(6, "").split("");
    chars[index] = value;

    const newOtp = chars.join("").trimEnd();
    formik.setFieldValue("otp", newOtp);

    if (value && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  // xử lý paste OTP
  const handlePaste = (e, index) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim();

    const allDigits = pastedData.split("").filter((char) => /^\d$/.test(char));
    if (allDigits.length === 0) return;

    const chars = formik.values.otp.padEnd(6, "").split("");

    if (allDigits.length === 6) {
      const newOtp = allDigits.join("");
      formik.setFieldValue("otp", newOtp);

      setTimeout(() => {
        document.getElementById(`otp-5`)?.focus();
      }, 0);
      return;
    }

    allDigits.forEach((digit, i) => {
      if (index + i < 6) {
        chars[index + i] = digit;
      }
    });

    const newOtp = chars.join("").trimEnd();
    formik.setFieldValue("otp", newOtp);

    const lastIndex = Math.min(index + allDigits.length - 1, 5);
    if (lastIndex < 5) {
      setTimeout(() => {
        document.getElementById(`otp-${lastIndex + 1}`)?.focus();
      }, 0);
    }
  };

  const handleKeyDown = (e, index) => {
    const key = e.key;

    const chars = formik.values.otp.padEnd(6, "").split("");
    // nhập số
    if (/^\d$/.test(key)) {
      e.preventDefault();

      chars[index] = key;
      formik.setFieldValue("otp", chars.join("").trimEnd());

      if (index < 5) {
        document.getElementById(`otp-${index + 1}`)?.focus();
      }
    }

    // BACKSPACE → LUÔN LÙI
    if (key === "Backspace") {
      e.preventDefault();
      if (chars[index]) {
        chars[index] = "";
      } else if (index > 0) {
        chars[index - 1] = "";
        document.getElementById(`otp-${index - 1}`)?.focus();
      }
      formik.setFieldValue("otp", chars.join("").trimEnd());
    }

    // ENTER → submit
    if (key === "Enter") {
      e.preventDefault();
      handleSubmit();
    }

    // ← (arrow left) cũng cho lùi
    if (key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      document.getElementById(`otp-${index - 1}`)?.focus();
    }

    // → (arrow right)
    if (key === "ArrowRight" && index < 5) {
      e.preventDefault();
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  // submit OTP
  const handleSubmit = async (newPassword, otp) => {
    try {
      const response = await resetPassword(email, otp, newPassword);

      if (response.status === "success") {
        showSuccess(
          "Password Updated",
          "Your password has been updated successfully.",
        );
        navigate("/login");
      }
    } catch (_err) {
      showError("Password Updating", error);
    }
  };

  const formik = useFormik({
    initialValues: {
      otp: "",
      newPassword: "",
      confirmPassword: "",
    },
    validationSchema: changePasswordSchema,
    onSubmit: async (values) => {
      await handleSubmit(values.newPassword, values.otp);
    },
  });

  const otpArray = (formik.values.otp || "").padEnd(6, " ").split("");

  return (
    <S.Container>
      <ConditionalPopover
        open={formik.touched.newPassword && formik.errors.newPassword}
        title={"Password Rules"}
        content={
          <PasswordRule
            password={formik.values.newPassword}
            key={formik.values.newPassword}
          />
        }
      >
        <S.AuthStyledWrapper>
          <S.BackLink onClick={() => navigate("/forgot-password")}>
            <ArrowLeft size={18} />
            <span>Back</span>
          </S.BackLink>

          <S.Title>Change Password</S.Title>

          <S.Text>
            We’ve sent a security code to your email <br />
            <strong>{email}</strong>
          </S.Text>

          <S.Form onSubmit={formik.handleSubmit}>
            <S.OTPWrapper>
              {otpArray.map((digit, index) => (
                <S.OTPInput
                  id={`otp-${index}`}
                  key={index}
                  name="otp"
                  value={digit}
                  onChange={(e) => handleChange(e.target.value, index)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  onPaste={(e) => handlePaste(e, index)}
                  inputMode="numeric"
                />
              ))}
            </S.OTPWrapper>

            {formik.errors.otp && formik.touched.otp && (
              <p style={{ color: "red", fontSize: "0.8rem" }}>
                {formik.errors.otp}
              </p>
            )}

            {/* NEW PASSWORD */}
            <AuthTextField
              icon={<Key />}
              label="New Password"
              name="newPassword"
              type={showPassword ? "text" : "password"}
              value={formik.values.newPassword}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.newPassword && formik.errors.newPassword}
            />

            {/* CONFIRM PASSWORD */}
            <AuthTextField
              icon={<Check />}
              label="Confirm New Password"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              value={formik.values.confirmPassword}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={
                formik.touched.confirmPassword && formik.errors.confirmPassword
              }
              rightIcon={
                <span onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </span>
              }
            />

            <S.ButtonWrapper>
              <S.Button
                $disabled={
                  loading ||
                  !formik.values.newPassword ||
                  !formik.values.confirmPassword ||
                  formik.values.newPassword !== formik.values.confirmPassword ||
                  formik.errors.newPassword ||
                  formik.errors.confirmPassword
                }
                disabled={
                  loading ||
                  !formik.values.newPassword ||
                  !formik.values.confirmPassword ||
                  formik.values.newPassword !== formik.values.confirmPassword ||
                  formik.errors.newPassword ||
                  formik.errors.confirmPassword
                }
                type="submit"
              >
                {loading ? "Verifying..." : "Update Password"}
              </S.Button>
            </S.ButtonWrapper>
          </S.Form>

          <S.Text>
            Didn’t receive code?{" "}
            {seconds > 0 ? (
              <span style={{ color: "#f97316" }}>Resend ({seconds}s)</span>
            ) : (
              <span
                style={{ color: "#f97316", cursor: "pointer" }}
                onClick={() => setSeconds(59)}
              >
                Resend
              </span>
            )}
          </S.Text>
        </S.AuthStyledWrapper>
      </ConditionalPopover>
    </S.Container>
  );
}
