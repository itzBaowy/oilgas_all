import React from "react";
import { ConfirmModal } from "@/components/ui/Modal";
import { useDeleteWarehouse } from "@/hooks/AdminHooks/useWarehouse";
import { WAREHOUSE_MESSAGES } from "@/messages/toastConstants";

const WarehouseDeleteModal = ({ isOpen, onClose, warehouse }) => {
  const deleteMutation = useDeleteWarehouse();

  const handleConfirm = async () => {
    if (!warehouse?.id) return;

    try {
      await deleteMutation.mutateAsync(warehouse.id);
      onClose();
    } catch (error) {
      // Error handled by hook
      console.error("Delete error:", error);
    }
  };

  const deleteMessages = WAREHOUSE_MESSAGES.DELETE;

  return (
    <ConfirmModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={handleConfirm}
      title={deleteMessages.TITLE}
      alertTitle="Warning"
      message={`${deleteMessages.CONFIRM}\n\nWarehouse: ${warehouse?.name || "N/A"}\nLocation: ${warehouse?.location || "N/A"}`}
      variant="danger"
      confirmText="Delete Warehouse"
      cancelText="Cancel"
      isLoading={deleteMutation.isPending}
    />
  );
};

export default WarehouseDeleteModal;
