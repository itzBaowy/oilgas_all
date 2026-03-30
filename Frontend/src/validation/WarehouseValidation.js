import * as yup from "yup";

// WAREHOUSE CREATE/UPDATE VALIDATION SCHEMA
export const warehouseSchema = yup.object().shape({
  name: yup
    .string()
    .required("Warehouse name is required")
    .min(3, "Warehouse name must be at least 3 characters")
    .max(100, "Warehouse name cannot exceed 100 characters")
    .trim(),
  
  location: yup
    .string()
    .required("Location is required")
    .min(5, "Location must be at least 5 characters")
    .max(200, "Location cannot exceed 200 characters")
    .trim(),
  
  capacity: yup
    .number()
    .required("Capacity is required")
    .positive("Capacity must be positive")
    .integer("Capacity must be a whole number")
    .min(1, "Capacity must be at least 1")
    .max(1000000, "Capacity cannot exceed 1,000,000 units")
    .typeError("Capacity must be a number"),
  
  oilCapacity: yup
    .number()
    .required("Oil capacity is required")
    .positive("Oil capacity must be positive")
    .integer("Oil capacity must be a whole number")
    .min(1, "Oil capacity must be at least 1")
    .max(1000000, "Oil capacity cannot exceed 1,000,000 liters")
    .typeError("Oil capacity must be a number"),
  
  status: yup
    .string()
    .required("Status is required")
    .oneOf(["ACTIVE", "MAINTENANCE", "INACTIVE"], "Invalid status")
    .default("ACTIVE"),
  
  description: yup
    .string()
    .max(500, "Description cannot exceed 500 characters")
    .nullable()
    .transform((value) => value || null),
});

// WAREHOUSE FILTER VALIDATION
export const warehouseFilterSchema = yup.object().shape({
  keyword: yup
    .string()
    .max(100, "Search keyword too long")
    .nullable(),
  
  status: yup
    .string()
    .oneOf(["ACTIVE", "MAINTENANCE", "INACTIVE", ""], "Invalid status filter")
    .nullable(),
  
  page: yup
    .number()
    .positive("Page must be positive")
    .integer("Page must be a whole number")
    .min(1, "Page must be at least 1")
    .default(1),
  
  pageSize: yup
    .number()
    .positive("Page size must be positive")
    .integer("Page size must be a whole number")
    .oneOf([5, 10, 20, 50], "Invalid page size")
    .default(10),
});
