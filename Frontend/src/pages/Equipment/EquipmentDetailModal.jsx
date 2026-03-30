import React, { useEffect } from "react";
import { Calendar, Wrench, DollarSign, User } from "lucide-react";
import { ViewModal } from "@/components/ui/Modal";
import {
  useGetEquipmentById,
  useGetMaintenanceHistory,
} from "@/hooks/EquipmentHooks/useEquipment";
import { useNotification } from "@/components/common/NotificationStack";
import { EQUIPMENT_MESSAGES } from "@/messages/toastConstants";
import { cn } from "@/lib/utils";

/**
 * EquipmentDetailModal - Modal xem chi tiết Equipment
 * Sử dụng TanStack Query hooks
 */
const EquipmentDetailModal = ({ equipmentId, isOpen, onClose, onEdit }) => {
  const { showError } = useNotification();

  // TanStack Query hooks - enabled khi isOpen && có equipmentId
  const {
    data: equipmentData,
    isLoading,
    isError: hasDetailError,
    error: detailError,
  } = useGetEquipmentById(isOpen ? equipmentId : null);

  const {
    data: maintenanceData,
    isLoading: maintenanceLoading,
    isError: hasMaintenanceError,
    error: maintenanceError,
  } = useGetMaintenanceHistory(isOpen ? equipmentId : null);

  // Lấy data từ response
  const equipment = equipmentData?.data || null;
  const maintenanceHistory = maintenanceData?.data || [];

  // Show error toast when fetch fails
  useEffect(() => {
    if (hasDetailError && detailError) {
      showError(
        EQUIPMENT_MESSAGES.DETAILS.LOAD_ERROR.title,
        detailError?.message || EQUIPMENT_MESSAGES.DETAILS.LOAD_ERROR.message
      );
    }
  }, [hasDetailError, detailError, showError]);

  useEffect(() => {
    if (hasMaintenanceError && maintenanceError) {
      showError(
        EQUIPMENT_MESSAGES.MAINTENANCE.LOAD_ERROR.title,
        maintenanceError?.message ||
        EQUIPMENT_MESSAGES.MAINTENANCE.LOAD_ERROR.message
      );
    }
  }, [hasMaintenanceError, maintenanceError, showError]);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const getStatusVariant = (status) => {
    switch (status) {
      case "Active":
        return "success";
      case "Inactive":
        return "default";
      case "Maintenance":
        return "warning";
      default:
        return "default";
    }
  };

  if (isLoading) {
    return (
      <ViewModal
        isOpen={isOpen}
        onClose={onClose}
        title="Equipment Details"
        size="lg"
      >
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </ViewModal>
    );
  }

  const handleEdit = onEdit && equipment ? () => onEdit(equipment) : undefined;

  return (
    <ViewModal
      isOpen={isOpen}
      onClose={onClose}
      title="Equipment Details"
      description={equipment ? `ID: ${equipment.equipmentId}` : ""}
      size="lg"
      onEdit={handleEdit}
    >
      {equipment ? (
        <>
          {/* Basic Information */}
          <ViewModal.Section title="Basic Information">
            <ViewModal.InfoGrid columns={2}>
              <ViewModal.InfoRow
                label="Equipment Name"
                value={equipment.name}
              />
              <ViewModal.InfoRow label="Type" value={equipment.type} />
              <ViewModal.InfoRow
                label="Serial Number"
                value={equipment.serialNumber}
              />
              <ViewModal.InfoRow
                label="Manufacturer"
                value={equipment.manufacturer}
              />
              <ViewModal.InfoRow label="Model" value={equipment.model} />
              <ViewModal.InfoRow label="Location" value={equipment.location} />
              <ViewModal.InfoRow
                label="Status"
                value={
                  <ViewModal.Badge variant={getStatusVariant(equipment.status)}>
                    {equipment.status}
                  </ViewModal.Badge>
                }
              />
              <ViewModal.InfoRow
                label="Install Date"
                value={formatDate(equipment.installDate)}
              />
            </ViewModal.InfoGrid>
          </ViewModal.Section>

          {/* Maintenance Schedule */}
          <ViewModal.Section title="Maintenance Schedule">
            <ViewModal.InfoGrid columns={2}>
              <ViewModal.InfoRow
                label="Last Maintenance"
                value={formatDate(equipment.lastMaintenanceDate)}
              />
              <ViewModal.InfoRow
                label="Next Maintenance"
                value={
                  <span
                    className={cn(
                      new Date(equipment.nextMaintenanceDate) < new Date()
                        ? "text-red-400"
                        : "text-green-400"
                    )}
                  >
                    {formatDate(equipment.nextMaintenanceDate)}
                  </span>
                }
              />
            </ViewModal.InfoGrid>
          </ViewModal.Section>

          {/* Technical Specifications */}
          {equipment.specifications &&
            Object.keys(equipment.specifications).length > 0 && (
              <ViewModal.Section title="Technical Specifications">
                <ViewModal.InfoGrid columns={2}>
                  {Object.entries(equipment.specifications).map(
                    ([key, value]) => (
                      <ViewModal.InfoRow
                        key={key}
                        label={key.replace(/([A-Z])/g, " $1").trim()}
                        value={value}
                      />
                    )
                  )}
                </ViewModal.InfoGrid>
              </ViewModal.Section>
            )}

          {/* Maintenance History */}
          <ViewModal.Section title="Maintenance History">
            {maintenanceLoading ? (
              <div className="flex items-center justify-center py-4">
                <div className="w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
              </div>
            ) : maintenanceHistory.length === 0 ? (
              <p className="text-foreground text-sm italic py-2">
                No maintenance records found.
              </p>
            ) : (
              <div className="space-y-3">
                {maintenanceHistory.map((record) => (
                  <div
                    key={record.id}
                    className="bg-background rounded-lg p-4 border border-gray-800"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <span className="text-sm text-foreground">
                          {formatDate(record.date)}
                        </span>
                      </div>
                      <ViewModal.Badge
                        variant={
                          record.type === "Preventive"
                            ? "success"
                            : record.type === "Corrective"
                              ? "warning"
                              : "info"
                        }
                      >
                        {record.type}
                      </ViewModal.Badge>
                    </div>
                    <p className="text-sm text-foreground mb-2">
                      {record.description}
                    </p>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {record.performedBy}
                      </div>
                      <div className="flex items-center gap-1">
                        <DollarSign className="h-3 w-3" />
                        {formatCurrency(record.cost).replace("$", "")}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ViewModal.Section>
        </>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <Wrench className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>Equipment not found</p>
        </div>
      )}
    </ViewModal>
  );
};

export default EquipmentDetailModal;
