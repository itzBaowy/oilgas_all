import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { useFormik } from "formik";
import { Lock, Eye, EyeOff, Clock } from "lucide-react";
import { useChangePassword } from "@/hooks/AuthHooks/useChangePassword";
import { profileChangePasswordSchema } from "@/validation/AuthValidation";
import { useNotification } from "@/components/common/NotificationStack";
import { AUTH_MESSAGES } from "@/messages/toastConstants";
import { useSecurityStore } from "@/store/SecurityStore";
import { formatDate } from "@/utils/FormatDate";
import RecentLog from "./RecentLog";
import * as S from "./styles/Security.styled";

const Security = () => {
  const { user } = useOutletContext();
  const security = useSecurityStore((state) => state.security);
  const { changePassword, loading } = useChangePassword();
  const { showSuccess, showError } = useNotification();
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const formik = useFormik({
    initialValues: {
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    validationSchema: profileChangePasswordSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        await changePassword(values.oldPassword, values.newPassword);

        showSuccess(
          AUTH_MESSAGES.CHANGE_PASSWORD.SUCCESS.title,
          AUTH_MESSAGES.CHANGE_PASSWORD.SUCCESS.message,
        );

        resetForm();
        setShowCurrentPassword(false);
        setShowNewPassword(false);
        setShowConfirmPassword(false);
      } catch (error) {
        const errorMessage = error.response?.data?.message;
        if (
          errorMessage?.includes("incorrect") ||
          errorMessage?.includes("wrong")
        ) {
          showError(
            AUTH_MESSAGES.CHANGE_PASSWORD.INCORRECT_CURRENT.title,
            AUTH_MESSAGES.CHANGE_PASSWORD.INCORRECT_CURRENT.message,
          );
        } else {
          showError(
            "Password Change Failed",
            errorMessage || "Failed to change password. Please try again.",
          );
        }
      }
    },
  });

  // Ưu tiên lấy từ security store, fallback sang user store
  const lastPasswordChangeAt =
    security?.lastPasswordChangeAt || user?.lastPasswordChangeAt;
  const displayLastPasswordChange = formatDate(lastPasswordChangeAt);

  return (
    <S.SecurityContainer>
      <S.PasswordSection>
        <S.SectionHeader>
          <S.SectionIcon>
            <Lock />
          </S.SectionIcon>
          <S.SectionTitle>Change Password</S.SectionTitle>
        </S.SectionHeader>

        <S.PasswordForm onSubmit={formik.handleSubmit}>
          <S.InputGroup>
            <S.Label>Current Password</S.Label>
            <S.InputWrapper>
              <S.Input
                type={showCurrentPassword ? "text" : "password"}
                placeholder="Enter current password"
                name="oldPassword"
                value={formik.values.oldPassword}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              <S.EyeButton
                type="button"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
              >
                {showCurrentPassword ? <EyeOff /> : <Eye />}
              </S.EyeButton>
            </S.InputWrapper>
            {formik.touched.oldPassword && formik.errors.oldPassword && (
              <S.ErrorText>{formik.errors.oldPassword}</S.ErrorText>
            )}
          </S.InputGroup>

          <S.InputGroup>
            <S.Label>New Password</S.Label>
            <S.InputWrapper>
              <S.Input
                type={showNewPassword ? "text" : "password"}
                placeholder="Enter new password"
                name="newPassword"
                value={formik.values.newPassword}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              <S.EyeButton
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
              >
                {showNewPassword ? <EyeOff /> : <Eye />}
              </S.EyeButton>
            </S.InputWrapper>
            {formik.touched.newPassword && formik.errors.newPassword && (
              <S.ErrorText>{formik.errors.newPassword}</S.ErrorText>
            )}
          </S.InputGroup>

          <S.InputGroup>
            <S.Label>Confirm New Password</S.Label>
            <S.InputWrapper>
              <S.Input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm new password"
                name="confirmPassword"
                value={formik.values.confirmPassword}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              <S.EyeButton
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <EyeOff /> : <Eye />}
              </S.EyeButton>
            </S.InputWrapper>
            {formik.touched.confirmPassword &&
              formik.errors.confirmPassword && (
                <S.ErrorText>{formik.errors.confirmPassword}</S.ErrorText>
              )}
          </S.InputGroup>

          <S.UpdateButton type="submit" disabled={loading}>
            {loading ? "Updating..." : "Update Password"}
          </S.UpdateButton>
        </S.PasswordForm>

        <S.LastChangeInfo>
          <Clock />
          Last Password Change: {displayLastPasswordChange}
        </S.LastChangeInfo>
      </S.PasswordSection>

      <RecentLog />
    </S.SecurityContainer>
  );
};

export default Security;
