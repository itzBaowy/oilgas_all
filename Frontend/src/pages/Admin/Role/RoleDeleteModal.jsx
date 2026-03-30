import React from "react";
import { X, AlertTriangle, Users } from "lucide-react";
import { useDeleteRole } from "@/hooks/AdminHooks/useRole";
import { useNotification } from "@/components/common/NotificationStack";
import { ROLE_MESSAGES } from "@/messages/toastConstants";
import { Button } from "@/components/ui/button";

import {
  ModalOverlay,
  ModalContainer,
  ModalHeader,
  ModalTitle,
  ModalBody,
  ModalFooter,
  LoadingSpinner,
} from "./styles/Role.styled";

const RoleDeleteModal = ({ isOpen, onClose, role }) => {
  const { showSuccess, showError } = useNotification();
  const deleteMutation = useDeleteRole();

  const handleDelete = async () => {
    if (!role) return;

    if (role._count?.users > 0) {
      showError(
        ROLE_MESSAGES.DELETE.HAS_USERS.title,
        ROLE_MESSAGES.DELETE.HAS_USERS.message
      );
      return;
    }

    if (["Admin", "Supervisor"].includes(role.name)) {
      showError(
        ROLE_MESSAGES.DELETE.PROTECTED.title,
        ROLE_MESSAGES.DELETE.PROTECTED.message
      );
      return;
    }

    try {
      await deleteMutation.mutateAsync(role.id);
      showSuccess(
        ROLE_MESSAGES.DELETE.SUCCESS.title,
        ROLE_MESSAGES.DELETE.SUCCESS.message
      );
      onClose();
    } catch (error) {
      const errorMessage = error?.response?.data?.message || error?.message;
      showError(
        ROLE_MESSAGES.DELETE.ERROR.title,
        errorMessage || ROLE_MESSAGES.DELETE.ERROR.message
      );
    }
  };

  const handleClose = () => {
    if (!deleteMutation.isPending) onClose();
  };

  if (!isOpen || !role) return null;

  const userCount = role._count?.users || 0;
  const hasUsers = userCount > 0;

  return (
    <ModalOverlay onClick={handleClose}>
      <ModalContainer $maxWidth="500px" onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle className="flex items-center gap-3">
            <AlertTriangle size={22} className="text-destructive" />
            Delete Role
          </ModalTitle>

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={handleClose}
            disabled={deleteMutation.isPending}
          >
            <X size={18} />
          </Button>
        </ModalHeader>

        <ModalBody>
          <div className="mb-5">
            <p className="text-sm text-foreground mb-3">
              Are you sure you want to delete the role{" "}
              <strong className="text-primary">
                "{role.name}"
              </strong>
              ?
            </p>

            <p className="text-xs text-muted-foreground">
              This action cannot be undone.
            </p>
          </div>

          {/* User Count Warning */}
          <div
            className={`rounded-lg p-4 flex items-start gap-3 border
              ${hasUsers
                ? "bg-destructive/10 border-destructive text-destructive"
                : "bg-primary/10 border-primary text-primary"
              }
            `}
          >
            <Users size={18} />

            <div>
              <p className="text-sm font-medium mb-1">
                {hasUsers ? "Cannot Delete Role" : "No Users Assigned"}
              </p>

              <p className="text-xs text-muted-foreground">
                {hasUsers
                  ? `This role is currently assigned to ${userCount} user${userCount > 1 ? "s" : ""
                  }. Please reassign or remove these users before deleting.`
                  : "This role has no users assigned and can be safely deleted."}
              </p>
            </div>
          </div>

          {/* Permission Count */}
          <div className="mt-4 p-3 rounded-lg bg-muted text-muted-foreground text-xs">
            <strong className="text-foreground">
              Permissions:
            </strong>{" "}
            {role.permissions?.includes("ALL")
              ? "All Permissions"
              : `${role.permissions?.length || 0} permissions`}
          </div>
        </ModalBody>

        <ModalFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={deleteMutation.isPending}
          >
            Cancel
          </Button>

          <Button
            type="button"
            variant="danger"
            onClick={handleDelete}
            disabled={deleteMutation.isPending || hasUsers}
          >
            {deleteMutation.isPending ? (
              <>
                <LoadingSpinner className="w-4 h-4 border-2" />
                Deleting...
              </>
            ) : (
              <>
                <AlertTriangle size={16} />
                Delete Role
              </>
            )}
          </Button>
        </ModalFooter>
      </ModalContainer>
    </ModalOverlay>
  );
};

export default RoleDeleteModal;