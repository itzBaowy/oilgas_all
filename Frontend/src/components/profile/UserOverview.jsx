import { Mail, Briefcase, Phone, Clock, Shield, Crown, User } from "lucide-react";
import { useState, useMemo } from "react";
import { useSecurityStore } from "@/store/SecurityStore";
import { useUserStore } from "@/store/UserStore";
import { useUpdateAvatar } from "@/hooks/AuthHooks/useProfile";
import * as S from "./styles/UserOverview.styled";
import { AvatarName } from "./../Avatar";
import { formatDateTime } from '@/utils/FormatDate';
import { groupPermissionsByCategory } from "@/utils/PermissionGrouper";
import PermissionsModal from "./PermissionsModal";
import AvatarUploadModal from "./AvatarUploadModal";
import EditProfileModal from "./EditProfileModal";

const UserOverview = () => {
  const user = useUserStore((state) => state.user);
  const security = useSecurityStore((state) => state.security);
  const updateUser = useUserStore((state) => state.updateUser);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [isEditProfileModalOpen, setIsEditProfileModalOpen] = useState(false);
  const { mutateAsync: updateAvatar } = useUpdateAvatar();

  const originalAvatar = useMemo(() => {
    if (user?.avatarCloudId && !user?.avatarCloudId.startsWith('blob:')) {
      return user.avatarCloudId;
    }
    return null;
  }, [user?.avatarCloudId]);

  const permissionCategories = user?.permissions?.length > 0 
    ? groupPermissionsByCategory(user.permissions)
    : [];

  const isAdmin = permissionCategories.length === 1 && permissionCategories[0]?.isAdmin;

  const userData = {
    fullName: user?.fullName,
    id: user?.id,
    email: user?.email,
    role: user?.role,
    status: user?.status,
    avatarCloudId: user?.avatarCloudId,
    phoneNumber: user?.phoneNumber || "Not provided",
    accountCreated: user?.createdAt || "N/A",
    lastLogin: security?.lastLoginAt || user?.lastLoginAt,
  };

  const handleAvatarSave = async (file) => {
    const tempUrl = URL.createObjectURL(file);    
    try {
      // Cập nhật giao diện người dùng ngay lập tức với hình đại diện tạm thời.
      updateUser({ 
        avatarCloudId: tempUrl, 
        isTemporaryAvatar: true 
      });
      // tải ảnh lên server
      const response = await updateAvatar(file); 
      // Cập nhật với URL hình đại diện thực tế sau khi tải lên thành công
      if (response?.data === true || response?.status === "success") {
        // Dọn dẹp URL blob
        URL.revokeObjectURL(tempUrl);
        // Tải lại để lấy dữ liệu mới từ server
        setTimeout(() => {
          window.location.reload();
        }, 500);
      }
    } catch (error) {
      console.error("Failed to update avatar:", error);
      URL.revokeObjectURL(tempUrl);
      updateUser({ 
        avatarCloudId: originalAvatar, 
        isTemporaryAvatar: false 
      });
    }
  };

  return (
    <>
      <S.ProfileHeader>
        <S.AvatarWrapper>
          <S.Avatar 
            onClick={() => setIsAvatarModalOpen(true)} 
            style={{ cursor: 'pointer' }}
            title="Click to change avatar"
          >
            <AvatarName 
              name={userData.fullName}
              avatarCloudId={userData.avatarCloudId}
              size="xl"
              onEdit={() => setIsAvatarModalOpen(true)}
            />
          </S.Avatar>
        </S.AvatarWrapper>
        <S.UserInfo>
          <S.UserName>{userData.fullName}</S.UserName>
          <S.UserMeta>
            <S.MetaItem>
              <span className="text-gray-400">ID:</span> {userData.id}
            </S.MetaItem>
            <S.MetaItem>
              <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-md text-xs font-semibold">
                {userData?.status}
              </span>
            </S.MetaItem>
          </S.UserMeta>
        </S.UserInfo>
        <S.EditButton onClick={() => setIsEditProfileModalOpen(true)}>
          <User size={16} />
          Edit Profile
        </S.EditButton>
      </S.ProfileHeader>

      <S.InfoGrid>
        <S.InfoCard>
          <S.InfoLabel>
            <Briefcase />
            Role
          </S.InfoLabel>
          <S.InfoValue>{userData?.role}</S.InfoValue>
        </S.InfoCard>

        <S.InfoCard>
          <S.InfoLabel>
            <Mail />
            Email Address
          </S.InfoLabel>
          <S.InfoValue>{userData?.email}</S.InfoValue>
        </S.InfoCard>

        <S.InfoCard>
          <S.InfoLabel>
            <Phone />
            Phone Number
          </S.InfoLabel>
          <S.InfoValue>{userData?.phoneNumber}</S.InfoValue>
        </S.InfoCard>

        <S.InfoCard>
          <S.InfoLabel>
            <Shield />
            Permissions
          </S.InfoLabel>
          <S.InfoValue>
            <S.PermissionTags>
              {permissionCategories.length > 0 ? (
                permissionCategories.map((category, index) => (
                  <S.PermissionTag 
                    key={index}
                    onClick={!category.isAdmin ? () => setIsModalOpen(true) : undefined}
                    $isAdmin={category.isAdmin}
                    $clickable={!category.isAdmin}
                  >
                    {category.isAdmin && <Crown size={14} />}
                    {category.isAdmin ? "ADMIN - All Permissions" : `${category.name} (${category.permissions.length})`}
                  </S.PermissionTag>
                ))
              ) : (
                <span>No permissions</span>
              )}
            </S.PermissionTags>
          </S.InfoValue>
        </S.InfoCard>
      </S.InfoGrid>

      <S.LastLoginInfo>
        <Clock size={16} />
        Last Login: {formatDateTime(userData?.lastLogin)}
      </S.LastLoginInfo>

      {!isAdmin && (
        <PermissionsModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          categories={permissionCategories}
        />
      )}

      <AvatarUploadModal
        isOpen={isAvatarModalOpen}
        onClose={() => setIsAvatarModalOpen(false)}
        currentAvatar={userData.avatarCloudId}
        onSave={handleAvatarSave}
      />

      <EditProfileModal
        isOpen={isEditProfileModalOpen}
        onClose={() => setIsEditProfileModalOpen(false)}
      />
    </>
  );
};

export default UserOverview;
