import React, { useState, useEffect } from "react";
import { FormModal } from "@/components/ui/Modal";
import {
  useScheduleMaintenance,
  useGetEngineers,
} from "@/hooks/EquipmentHooks/useEquipment";
import { useNotification } from "@/components/common/NotificationStack";
import { MAINTENANCE_MESSAGES } from "@/messages/toastConstants";
import { cn } from "@/lib/utils";

/**
 * ScheduleMaintenanceModal - Schedule maintenance for Equipment
 * SRS 3.2.2.6b - Maintenance Assign (Schedule)
 *
 * Props:
 * - isOpen: boolean - Modal open state
 * - onClose: function - Close handler
 * - equipment: object - Selected equipment ({ equipmentId, name, type, ... })
 */

// Predefined maintenance types (matches Backend validation)
const MAINTENANCE_TYPES = [
  "Preventive",
  "Corrective",
  "Calibration",
  "Inspection",
  "Replacement",
];

// Form Field Component
const FormField = ({ label, required, error, children, hint }) => (
  <div className="space-y-1.5">
    <label className="text-sm font-medium text-gray-300">
      {label} {required && <span className="text-red-400">*</span>}
    </label>
    {children}
    {error && <p className="text-xs text-red-400">{error}</p>}
    {hint && !error && <p className="text-xs text-gray-500">{hint}</p>}
  </div>
);

// Input Component
const Input = ({ error, ...props }) => (
  <input
    {...props}
    className={cn(
      "w-full px-3 py-2 rounded-md",
      "bg-gray-900 border text-white",
      "placeholder:text-gray-500",
      "focus:outline-none focus:ring-2 focus:ring-cyan-500",
      "disabled:opacity-50 disabled:cursor-not-allowed",
      error ? "border-red-500" : "border-gray-700"
    )}
  />
);

// Select Component
const Select = ({ error, children, placeholder, ...props }) => (
  <select
    {...props}
    className={cn(
      "w-full px-3 py-2 rounded-md",
      "bg-gray-900 border text-white",
      "focus:outline-none focus:ring-2 focus:ring-cyan-500",
      "disabled:opacity-50 disabled:cursor-not-allowed",
      error ? "border-red-500" : "border-gray-700"
    )}
  >
    {placeholder && (
      <option value="" disabled>
        {placeholder}
      </option>
    )}
    {children}
  </select>
);

// Textarea Component
const Textarea = ({ error, ...props }) => (
  <textarea
    {...props}
    className={cn(
      "w-full px-3 py-2 rounded-md min-h-[80px]",
      "bg-gray-900 border text-white",
      "placeholder:text-gray-500",
      "focus:outline-none focus:ring-2 focus:ring-cyan-500",
      "disabled:opacity-50 disabled:cursor-not-allowed",
      error ? "border-red-500" : "border-gray-700"
    )}
  />
);

// Initial form state
const initialFormData = {
  type: "",
  date: "",
  engineerId: "",
  description: "",
  cost: "",
};

const ScheduleMaintenanceModal = ({ isOpen, onClose, equipment }) => {
  const { showSuccess, showError } = useNotification();

  // Hooks
  const scheduleMutation = useScheduleMaintenance();
  const { data: engineersData, isLoading: engineersLoading } =
    useGetEngineers();

  // Extract engineers list from response
  const engineers = engineersData?.data?.data?.items || engineersData?.data?.data || [];

  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);

  const isLoading = scheduleMutation.isPending;

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData({ ...initialFormData });
      setErrors({});
      setSubmitError(null);
    }
  }, [isOpen]);

  // Get today's date in YYYY-MM-DD format for min date validation
  const getTodayDateString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error when user types
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};
    const validation = MAINTENANCE_MESSAGES.SCHEDULE.VALIDATION;

    if (!formData.type) {
      newErrors.type = validation.REQUIRED_TYPE;
    }

    if (!formData.date) {
      newErrors.date = validation.REQUIRED_DATE;
    } else {
      const selectedDate = new Date(formData.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        newErrors.date = validation.DATE_PAST;
      }
    }

    if (!formData.engineerId) {
      newErrors.engineerId = validation.REQUIRED_ENGINEER;
    }

    // Validate cost if provided
    if (formData.cost && (isNaN(formData.cost) || Number(formData.cost) < 0)) {
      newErrors.cost = "Cost must be a positive number";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle submit
  const handleSubmit = async () => {
    setSubmitError(null);

    if (!validateForm()) {
      return;
    }

    const payload = {
      engineerId: formData.engineerId,
      type: formData.type,
      date: formData.date,
      description: formData.description.trim() || undefined,
      cost: formData.cost ? Number(formData.cost) : undefined,
    };

    try {
      await scheduleMutation.mutateAsync({
        equipmentId: equipment.equipmentId,
        payload,
      });

      // Show success toast
      showSuccess(
        MAINTENANCE_MESSAGES.SCHEDULE.SUCCESS.title,
        MAINTENANCE_MESSAGES.SCHEDULE.SUCCESS.message
      );

      onClose();
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        MAINTENANCE_MESSAGES.SCHEDULE.ERROR.message;
      showError(MAINTENANCE_MESSAGES.SCHEDULE.ERROR.title, message);
      setSubmitError(message);
    }
  };

  // Check if form is valid for submit button state
  const isValid = formData.type && formData.date && formData.engineerId;

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      title="Schedule Maintenance"
      description={
        equipment
          ? `Schedule maintenance for: ${equipment.name} (${equipment.equipmentId})`
          : "Schedule equipment maintenance"
      }
      mode="create"
      isLoading={isLoading || engineersLoading}
      isValid={isValid}
      size="lg"
    >
      {/* Error Alert */}
      {submitError && (
        <div className="mb-4 p-3 rounded-md bg-red-950/50 border border-red-900 text-red-400 text-sm">
          {submitError}
        </div>
      )}

      {/* Equipment Info (read-only) */}
      <div className="mb-4 p-3 rounded-md bg-gray-900/50 border border-gray-800">
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <span className="text-gray-500">Equipment:</span>{" "}
            <span className="text-white font-medium">
              {equipment?.name || "—"}
            </span>
          </div>
          <div>
            <span className="text-gray-500">Code:</span>{" "}
            <span className="text-cyan-400 font-mono">
              {equipment?.equipmentId || "—"}
            </span>
          </div>
          <div>
            <span className="text-gray-500">Type:</span>{" "}
            <span className="text-white">{equipment?.type || "—"}</span>
          </div>
          <div>
            <span className="text-gray-500">Status:</span>{" "}
            <span className="text-white">{equipment?.status || "—"}</span>
          </div>
        </div>
      </div>

      {/* Form Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Maintenance Type"
          required
          error={errors.type}
        >
          <Select
            name="type"
            value={formData.type}
            onChange={handleChange}
            error={errors.type}
            placeholder="Select maintenance type"
          >
            {MAINTENANCE_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField
          label="Scheduled Date"
          required
          error={errors.date}
        >
          <Input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            error={errors.date}
            min={getTodayDateString()}
          />
        </FormField>

        <FormField
          label="Responsible Engineer"
          required
          error={errors.engineerId}
        >
          <Select
            name="engineerId"
            value={formData.engineerId}
            onChange={handleChange}
            error={errors.engineerId}
            placeholder="Select engineer"
            disabled={engineersLoading}
          >
            {Array.isArray(engineers) &&
              engineers.map((eng) => (
                <option key={eng.id || eng._id} value={eng.id || eng._id}>
                  {eng.fullName} ({eng.email})
                </option>
              ))}
          </Select>
        </FormField>

        <FormField
          label="Estimated Cost ($)"
          error={errors.cost}
          hint="Optional"
        >
          <Input
            type="number"
            name="cost"
            value={formData.cost}
            onChange={handleChange}
            placeholder="e.g., 1200"
            error={errors.cost}
            min="0"
            step="0.01"
          />
        </FormField>
      </div>

      {/* Description */}
      <div className="mt-4">
        <FormField label="Description" hint="Optional - describe the maintenance work">
          <Textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="e.g., Quarterly pump inspection, oil change, pressure test..."
          />
        </FormField>
      </div>
    </FormModal>
  );
};

export default ScheduleMaintenanceModal;
