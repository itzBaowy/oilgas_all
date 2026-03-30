import { useMutation } from "@tanstack/react-query";
import { updateAvatarService, updateProfileService } from "@/services/Auth/ProfileService";
import { useNotification } from "@/components/common/NotificationStack";
import { AUTH_MESSAGES } from "@/messages/toastConstants";

export const useUpdateAvatar = () => {
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: async (avatarFile) => {
      const formData = new FormData();
      formData.append("avatar", avatarFile);
      return await updateAvatarService(formData);
    },
    onSuccess: () => {
      showSuccess("Update successful", "Avatar has been updated successfully!");
    },
    onError: (error) => {
      const errorMessage = error?.response?.data?.message ||
        "Unable to update avatar. Please try again.";
      showError("Update failed", errorMessage);
    },
  });
};

export const useUpdateProfile = () => {
  const { showSuccess, showError } = useNotification();

  return useMutation({
    mutationFn: async (profileData) => {
      return await updateProfileService(profileData);
    },
    onSuccess: () => {
      showSuccess(
        AUTH_MESSAGES.AVATAR_UPDATE.SUCCESS.title,
        "Profile has been updated successfully!"
      );
    },
    onError: (error) => {
      const errorMessage = error?.response?.data?.message ||
        AUTH_MESSAGES.AVATAR_UPDATE.ERROR.message;
      showError(AUTH_MESSAGES.AVATAR_UPDATE.ERROR.title, errorMessage);
    },
  });
};
