import React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ConfirmModal } from "@/components/ui/Modal";
import { useDeleteEquipment } from "@/hooks/EquipmentHooks/useEquipment";
import { useNotification } from "@/components/common/NotificationStack";
import { EQUIPMENT_MESSAGES } from "@/messages/toastConstants";

/**
 * EquipmentDeleteModal - Modal xác nhận xóa Equipment
 * Sử dụng TanStack Query mutation hook
 */
const EquipmentDeleteModal = ({ isOpen, onClose, equipment }) => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  // TanStack Query mutation hook
  const deleteMutation = useDeleteEquipment();

  // Handle confirm delete
  const handleConfirm = async () => {
    if (!equipment?.equipmentId) return;

    try {
      await deleteMutation.mutateAsync(equipment.equipmentId);

      // Invalidate cache để refetch danh sách
      queryClient.invalidateQueries({ queryKey: ["equipments"] });

      // Show success toast
      showSuccess(
        EQUIPMENT_MESSAGES.DELETE.SUCCESS.title,
        EQUIPMENT_MESSAGES.DELETE.SUCCESS.message
      );

      onClose();
    } catch (err) {
      // Show error toast
      const message =
        err?.response?.data?.message ||
        err?.message ||
        EQUIPMENT_MESSAGES.DELETE.ERROR.message;
      showError(EQUIPMENT_MESSAGES.DELETE.ERROR.title, message);
    }
  };

  if (!equipment) return null;

  return (
    <ConfirmModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={handleConfirm}
      title={EQUIPMENT_MESSAGES.DELETE.TITLE}
      message={
        <div className="space-y-3">
          <p className="text-gray-300">{EQUIPMENT_MESSAGES.DELETE.CONFIRM}</p>
          <div className="p-3 rounded-md bg-gray-900 border border-gray-700">
            <p className="text-white font-medium">{equipment.name}</p>
            <p className="text-sm text-gray-400 mt-1">
              Serial: {equipment.serialNumber}
            </p>
            {equipment.location && (
              <p className="text-sm text-gray-400">
                Location: {equipment.location}
              </p>
            )}
          </div>
          <p className="text-sm text-red-400">This action cannot be undone.</p>
        </div>
      }
      variant="danger"
      confirmText="Delete Equipment"
      cancelText="Cancel"
      isLoading={deleteMutation.isPending}
    />
  );
};

export default EquipmentDeleteModal;
