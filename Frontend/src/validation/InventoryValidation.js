import * as yup from "yup";

// RECEIVE INVENTORY VALIDATION
export const receiveInventorySchema = yup.object().shape({
  warehouseId: yup
    .string()
    .required("Warehouse destination is required"),
  equipmentId: yup
    .string()
    .required("Equipment ID is required")
    .min(3, "Equipment ID must be at least 3 characters"),
  quantity: yup
    .number()
    .required("Quantity is required")
    .positive("Quantity must be positive")
    .integer("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1"),
  supplierName: yup
    .string()
    .required("Supplier name is required")
    .min(2, "Supplier name must be at least 2 characters"),
  dateReceived: yup
    .date()
    .required("Date received is required")
    .max(new Date(), "Date cannot be in the future"),
  notes: yup
    .string()
    .optional()
    .max(500, "Notes cannot exceed 500 characters"),
});

// DISPATCH INVENTORY VALIDATION
export const dispatchInventorySchema = yup.object().shape({
  warehouseId: yup
    .string()
    .required("Source warehouse is required"),
  equipmentId: yup
    .string()
    .required("Equipment ID is required")
    .min(3, "Equipment ID must be at least 3 characters"),
  quantityToDispatch: yup
    .number()
    .required("Quantity to dispatch is required")
    .positive("Quantity must be positive")
    .integer("Quantity must be a whole number")
    .min(1, "Quantity must be at least 1"),
  destination: yup
    .string()
    .required("Destination is required")
    .min(3, "Destination must be at least 3 characters")
    .max(200, "Destination cannot exceed 200 characters"),
  dateDispatched: yup
    .date()
    .required("Date dispatched is required")
    .max(new Date(), "Date cannot be in the future"),
  notes: yup
    .string()
    .optional()
    .max(500, "Notes cannot exceed 500 characters"),
});
