import React from "react";
import { User, Mail, Phone, AlertCircle } from "lucide-react";
import { useFormik } from "formik";
import { FormModal } from "@/components/ui/Modal";
import { useUpdateProfile } from "@/hooks/AuthHooks/useProfile";
import { profileSchema } from "@/validation/ProfileValidation";
import { useUserStore } from "@/store/UserStore";
import * as S from "./styles/EditProfileModal.styled";

const EditProfileModal = ({ isOpen, onClose }) => {
  const user = useUserStore((state) => state.user);
  const updateUser = useUserStore((state) => state.updateUser);
  const { mutateAsync: updateProfile, isPending } = useUpdateProfile();

  const formik = useFormik({
    initialValues: {
      fullName: user?.fullName || "",
      phoneNumber: user?.phoneNumber || "",
    },
    validationSchema: profileSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      try {
        const response = await updateProfile(values);
        
        if (response?.data || response?.status === "success") {
          // Update local user state
          updateUser({
            fullName: values.fullName,
            phoneNumber: values.phoneNumber,
          });
          
          // Close modal after successful update
          onClose();
        }
      } catch (error) {
        console.error("Failed to update profile:", error);
      }
    },
  });

  const handleClose = () => {
    if (!isPending) {
      formik.resetForm();
      onClose();
    }
  };

  return (
    <FormModal
      isOpen={isOpen}
      onClose={handleClose}
      onSubmit={formik.handleSubmit}
      title="Edit Profile"
      description="Update your personal information"
      mode="edit"
      isLoading={isPending}
      isValid={formik.isValid && formik.dirty}
      submitText="Save Changes"
      size="md"
    >
      <S.ModalContent>
        {/* Full Name */}
        <S.FormGroup>
          <S.Label htmlFor="fullName">
            <User />
            Full Name
          </S.Label>
          <S.InputWrapper>
            <S.StyledInput
              id="fullName"
              name="fullName"
              type="text"
              placeholder="Enter your full name"
              value={formik.values.fullName}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              $hasError={formik.touched.fullName && formik.errors.fullName}
              disabled={isPending}
            />
          </S.InputWrapper>
          {formik.touched.fullName && formik.errors.fullName && (
            <S.ErrorMessage>
              <AlertCircle size={14} />
              {formik.errors.fullName}
            </S.ErrorMessage>
          )}
        </S.FormGroup>

        {/* Phone Number */}
        <S.FormGroup>
          <S.Label htmlFor="phoneNumber">
            <Phone />
            Phone Number
          </S.Label>
          <S.InputWrapper>
            <S.StyledInput
              id="phoneNumber"
              name="phoneNumber"
              type="tel"
              placeholder="Enter your phone number"
              value={formik.values.phoneNumber}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              $hasError={formik.touched.phoneNumber && formik.errors.phoneNumber}
              disabled={isPending}
            />
          </S.InputWrapper>
          {formik.touched.phoneNumber && formik.errors.phoneNumber && (
            <S.ErrorMessage>
              <AlertCircle size={14} />
              {formik.errors.phoneNumber}
            </S.ErrorMessage>
          )}
        </S.FormGroup>

        {/* Email (Read-only) */}
        <S.FormGroup>
          <S.Label htmlFor="email">
            <Mail />
            Email Address
          </S.Label>
          <S.DisabledField>
            {user?.email || "N/A"}
          </S.DisabledField>
        </S.FormGroup>
      </S.ModalContent>
    </FormModal>
  );
};

export default EditProfileModal;
