import React, { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { FormModal } from "@/components/ui/Modal";
import {
  useCreateEquipment,
  useUpdateEquipment,
  useGetEquipmentStatuses,
  useGetEquipmentTypes,
} from "@/hooks/EquipmentHooks/useEquipment";
import { useNotification } from "@/components/common/NotificationStack";
import { EQUIPMENT_MESSAGES } from "@/messages/toastConstants";
import { cn } from "@/lib/utils";

// Form Field Component
const FormField = ({ label, required, error, children }) => (
  <div className="space-y-1.5">
    <label className="text-sm font-medium text-foreground">
      {label} {required && <span className="text-red-400">*</span>}
    </label>
    {children}
    {error && <p className="text-xs text-red-400">{error}</p>}
  </div>
);

// Input Component
const Input = ({ error, disabled, ...props }) => (
  <input
    {...props}
    disabled={disabled}
    className={cn(
      "w-full px-3 py-2 rounded-md",
      "bg-background border text-foreground",
      "placeholder:text-gray-500",
      "focus:outline-none focus:ring-2 focus:ring-cyan-500",
      error ? "border-red-500" : "border-gray-700",
      disabled && "opacity-50 cursor-not-allowed bg-gray-800",
    )}
  />
);

// Select Component
const Select = ({ error, children, ...props }) => (
  <select
    {...props}
    className={cn(
      "w-full px-3 py-2 rounded-md",
      "bg-background border text-foreground",
      "focus:outline-none focus:ring-2 focus:ring-cyan-500",
      error ? "border-red-500" : "border-gray-700",
    )}
  >
    {children}
  </select>
);

// Textarea Component
const Textarea = ({ error, ...props }) => (
  <textarea
    {...props}
    className={cn(
      "w-full px-3 py-2 rounded-md min-h-[100px]",
      "bg-background border text-foreground font-mono text-sm",
      "placeholder:text-foreground",
      "focus:outline-none focus:ring-2 focus:ring-cyan-500",
      error ? "border-red-500" : "border-gray-700",
    )}
  />
);

// Initial form state
const initialFormData = {
  name: "",
  type: "",
  serialNumber: "",
  model: "",
  manufacturer: "",
  location: "",
  status: "Active",
  installDate: "",
  specifications: "",
  description: "",
};

const EquipmentFormModal = ({
  isOpen,
  onClose,
  mode = "create",
  equipment = null,
}) => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  // TanStack Query hooks
  const { data: statusesData } = useGetEquipmentStatuses();
  const { data: typesData } = useGetEquipmentTypes();
  const createMutation = useCreateEquipment();
  const updateMutation = useUpdateEquipment();

  // Lấy data từ response
  const statuses = statusesData?.data || [];
  const types = typesData?.data || [];

  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);

  const isEditMode = mode === "edit";
  const isLoading = createMutation.isPending || updateMutation.isPending;

  // Initialize form with equipment data in edit mode
  useEffect(() => {
    if (isOpen) {
      if (isEditMode && equipment) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setFormData({
          name: equipment.name || "",
          type: equipment.type || "",
          serialNumber: equipment.serialNumber || "",
          model: equipment.model || "",
          manufacturer: equipment.manufacturer || "",
          location: equipment.location || "",
          status: equipment.status || "Active",
          installDate: equipment.installDate
            ? equipment.installDate.split("T")[0]
            : "",
          specifications: equipment.specifications
            ? JSON.stringify(equipment.specifications, null, 2)
            : "",
          description: equipment.description || "",
        });
      } else {
        setFormData(initialFormData);
      }
      setErrors({});
      setSubmitError(null);
    }
  }, [isOpen, isEditMode, equipment]);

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

    if (!formData.name.trim()) {
      newErrors.name = "Equipment name is required";
    }

    if (!formData.type.trim()) {
      newErrors.type = "Equipment type is required";
    }

    // Only validate these fields in create mode (they are disabled in edit mode)
    if (!isEditMode) {
      if (!formData.serialNumber.trim()) {
        newErrors.serialNumber = "Serial number is required";
      }

      if (!formData.model.trim()) {
        newErrors.model = "Model is required";
      }

      if (!formData.manufacturer.trim()) {
        newErrors.manufacturer = "Manufacturer is required";
      }

      if (!formData.installDate) {
        newErrors.installDate = "Install date is required";
      } else if (new Date(formData.installDate) > new Date()) {
        newErrors.installDate = "Install date cannot be in the future";
      }
    }

    if (!formData.location.trim()) {
      newErrors.location = "Location is required";
    }

    // Validate JSON
    if (formData.specifications.trim()) {
      try {
        JSON.parse(formData.specifications);
      } catch {
        newErrors.specifications = "Invalid JSON format";
      }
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

    // Prepare data
    const submitData = {
      ...formData,
      specifications: formData.specifications.trim()
        ? JSON.parse(formData.specifications)
        : {},
    };

    try {
      if (isEditMode) {
        // UPDATE
        await updateMutation.mutateAsync({
          equipmentId: equipment.equipmentId,
          payload: submitData,
        });
      } else {
        // CREATE
        await createMutation.mutateAsync(submitData);
      }

      // Invalidate cache để refetch danh sách
      queryClient.invalidateQueries({ queryKey: ["equipments"] });

      // Show success toast
      const successMsg = isEditMode
        ? EQUIPMENT_MESSAGES.UPDATE.SUCCESS
        : EQUIPMENT_MESSAGES.CREATE.SUCCESS;
      showSuccess(successMsg.title, successMsg.message);

      onClose();
    } catch (err) {
      // Show error toast
      const errorMsg = isEditMode
        ? EQUIPMENT_MESSAGES.UPDATE.ERROR
        : EQUIPMENT_MESSAGES.CREATE.ERROR;
      const message =
        err?.response?.data?.message || err?.message || errorMsg.message;
      showError(errorMsg.title, message);
      setSubmitError(message);
    }
  };

  // Check if form is valid (different requirements for create vs edit mode)
  const isValid = isEditMode
    ? formData.name && formData.type && formData.location // Edit mode: only editable fields required
    : formData.name && formData.type && formData.serialNumber && formData.model && formData.manufacturer && formData.location && formData.installDate; // Create mode: all required fields

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      title={isEditMode ? "Edit Equipment" : "Add New Equipment"}
      description={
        isEditMode
          ? `Editing: ${equipment?.name}`
          : "Fill in the equipment details below"
      }
      mode={mode}
      isLoading={isLoading}
      isValid={isValid}
      size="lg"
    >
      {/* Error Alert */}
      {submitError && (
        <div className="mb-4 p-3 rounded-md bg-red-950/50 border border-red-900 text-red-400 text-sm">
          {submitError}
        </div>
      )}

      {/* Form Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField label="Equipment Name" required error={errors.name}>
          <Input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter equipment name"
            error={errors.name}
          />
        </FormField>

        <FormField label="Type" required error={errors.type}>
          <Select
            name="type"
            value={formData.type}
            onChange={handleChange}
            error={errors.type}
          >
            <option value="">Select equipment type</option>
            {types.length > 0 ? (
              types.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))
            ) : (
              <>
                <option value="Pump">Pump</option>
                <option value="Valve">Valve</option>
                <option value="Compressor">Compressor</option>
                <option value="Sensor">Sensor</option>
                <option value="Oil Pump">Oil Pump</option>
                <option value="Other">Other</option>
              </>
            )}
          </Select>
        </FormField>

        <FormField label="Serial Number" required={!isEditMode} error={errors.serialNumber}>
          <Input
            type="text"
            name="serialNumber"
            value={formData.serialNumber}
            onChange={handleChange}
            placeholder="Enter serial number"
            error={errors.serialNumber}
            disabled={isEditMode}
          />
          {isEditMode && (
            <p className="text-xs text-gray-500 mt-1">
              Serial number cannot be changed after creation
            </p>
          )}
        </FormField>

        <FormField label="Model" required={!isEditMode} error={errors.model}>
          <Input
            type="text"
            name="model"
            value={formData.model}
            onChange={handleChange}
            placeholder="Enter model"
            error={errors.model}
            disabled={isEditMode}
          />
          {isEditMode && (
            <p className="text-xs text-gray-500 mt-1">
              Model cannot be changed after creation
            </p>
          )}
        </FormField>

        <FormField label="Manufacturer" required={!isEditMode} error={errors.manufacturer}>
          <Input
            type="text"
            name="manufacturer"
            value={formData.manufacturer}
            onChange={handleChange}
            placeholder="Enter manufacturer"
            error={errors.manufacturer}
            disabled={isEditMode}
          />
          {isEditMode && (
            <p className="text-xs text-gray-500 mt-1">
              Manufacturer cannot be changed after creation
            </p>
          )}
        </FormField>

        <FormField label="Location" required error={errors.location}>
          <Input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="Enter location"
            error={errors.location}
          />
        </FormField>

        <FormField label="Status" required>
          <Select name="status" value={formData.status} onChange={handleChange}>
            {statuses.length > 0 ? (
              statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))
            ) : (
              <>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Maintenance">Maintenance</option>
              </>
            )}
          </Select>
        </FormField>

        <FormField label="Install Date" required={!isEditMode} error={errors.installDate}>
          <Input
            type="date"
            name="installDate"
            value={formData.installDate}
            onChange={handleChange}
            error={errors.installDate}
            disabled={isEditMode}
          />
          {isEditMode && (
            <p className="text-xs text-gray-500 mt-1">
              Install date cannot be changed after creation
            </p>
          )}
        </FormField>
      </div>

      {/* Description */}
      <div className="mt-4">
        <FormField label="Description">
          <Textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter equipment description (optional)"
            className="min-h-[80px]"
          />
        </FormField>
      </div>

      {/* Specifications */}
      <div className="mt-4">
        <FormField
          label="Technical Specifications (JSON)"
          error={errors.specifications}
        >
          <Textarea
            name="specifications"
            value={formData.specifications}
            onChange={handleChange}
            placeholder={`{
  "power": "500 HP",
  "flowRate": "1500 GPM",
  "pressure": "150 PSI"
}`}
            error={errors.specifications}
          />
          <p className="text-xs text-gray-500 mt-1">
            Optional: Enter specifications as valid JSON
          </p>
        </FormField>
      </div>
    </FormModal>
  );
};

export default EquipmentFormModal;
