import { X, Crown } from "lucide-react";
import * as S from "./styles/PermissionsModal.styled";

const PermissionsModal = ({ isOpen, onClose, categories }) => {
  if (!isOpen) return null;

  const isAdmin = categories.length === 1 && categories[0]?.isAdmin;

  return (
    <S.ModalOverlay onClick={onClose}>
      <S.ModalContent onClick={(e) => e.stopPropagation()}>
        <S.ModalHeader>
          <S.ModalTitle>
            {isAdmin && <Crown size={24} className="mr-2 text-amber-400" />}
            Your Permissions
          </S.ModalTitle>
          <S.CloseButton onClick={onClose}>
            <X size={20} />
          </S.CloseButton>
        </S.ModalHeader>

        <S.ModalBody>
          {isAdmin ? (
            <S.AdminMessage>
              <Crown size={48} />
              <h3>Administrator Access</h3>
              <p>Admin has all system permissions</p>
            </S.AdminMessage>
          ) : (
            categories.map((category) => (
              <S.CategorySection key={category.name}>
                <S.CategoryTitle>{category.name}</S.CategoryTitle>
                <S.PermissionList>
                  {category.permissions.map((permission, index) => (
                    <S.PermissionItem key={index}>
                      {permission}
                    </S.PermissionItem>
                  ))}
                </S.PermissionList>
              </S.CategorySection>
            ))
          )}
        </S.ModalBody>
      </S.ModalContent>
    </S.ModalOverlay>
  );
};

export default PermissionsModal;
