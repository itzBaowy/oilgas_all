/**
 * Equipment Module Exports
 * SHARED MODULE - Accessible by Admin, Supervisor, Engineer
 * 
 * Permission-based access:
 * - View: All roles
 * - Create/Edit: Admin, Supervisor
 * - Delete: Admin only
 */

export { default as EquipmentList } from "./EquipmentList";
export { default as EquipmentDetailModal } from "./EquipmentDetailModal";
export { default as EquipmentFormModal } from "./EquipmentFormModal";
export { default as EquipmentDeleteModal } from "./EquipmentDeleteModal";
export { default as MaintenanceHistoryList } from "./MaintenanceHistoryList";
export { default as SimulateFaultModal } from "./SimulateFaultModal";
