import * as Yup from "yup";

export const incidentResponseSchema = Yup.object({
  status: Yup.string()
    .oneOf(["PENDING_VERIFICATION", "IN_PROGRESS", "RESOLVED"], "Invalid status selected")
    .required("Status is required"),
});

export const manualReportSchema = Yup.object({
  type: Yup.string()
    .oneOf(
      ["PRESSURE_ANOMALY", "TEMPERATURE_ANOMALY", "LEAKAGE", "EQUIPMENT_FAILURE", "SENSOR_MALFUNCTION"],
      "Invalid incident type"
    )
    .required("Incident type is required"),
  severity: Yup.string()
    .oneOf(["WARNING", "CRITICAL", "FATAL"], "Invalid severity level")
    .required("Severity is required"),
  description: Yup.string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(500, "Description cannot exceed 500 characters")
    .required("Description is required"),
});

export const incidentFilterSchema = Yup.object({
  incidentId: Yup.string().trim(),
  instrumentId: Yup.string().trim(),
  status: Yup.string(),
  severity: Yup.string(),
  type: Yup.string(),
  startDate: Yup.date().nullable(),
  endDate: Yup.date()
    .nullable()
    .min(Yup.ref("startDate"), "End date cannot be before start date"),
});
