/**
 * Instrument Module Exports
 * SHARED MODULE - Accessible by Admin, Supervisor, Engineer
 * 
 * Permission-based access:
 * - View: All roles (Admin, Supervisor, Engineer)
 * - Create: Admin only
 * - Edit: Admin, Supervisor
 * - Delete: Admin only
 * - Assign Engineer: Admin, Supervisor
 */

export { default as InstrumentList } from "./InstrumentList";
export { default as InstrumentDetailModal } from "./InstrumentDetailModal";
export { default as InstrumentFormModal } from "./InstrumentFormModal";
export { default as InstrumentDeleteModal } from "./InstrumentDeleteModal";
export { default as AssignEngineerModal } from "./AssignEngineerModal";
export { default as ManualReportModal } from "./ManualReportModal";
