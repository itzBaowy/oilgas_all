import React, { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { FormModal } from "@/components/ui/Modal";
import {
  useCreateInstrument,
  useUpdateInstrument,
  useGetInstrumentTypes,
  useGetInstrumentStatuses,
  useGetLocations,
} from "@/hooks/InstrumentHooks/useInstrument";
import { useNotification } from "@/components/common/NotificationStack";
import { INSTRUMENT_MESSAGES } from "@/messages/toastConstants";
import { cn } from "@/lib/utils";
import OffshoreTacticalMap from "@/components/map/OffshoreTacticalMap";
import CreatableSelect from "@/components/common/CreatableSelect";

const FormField = ({ label, required, error, children, hint }) => (
  <div className="space-y-1.5">
    <label className="text-sm font-medium text-foreground">
      {label} {required && <span className="text-red-400">*</span>}
    </label>
    {children}
    {error && <p className="text-xs text-red-400">{error}</p>}
    {hint && !error && <p className="text-xs text-gray-500">{hint}</p>}
  </div>
);

const Input = ({ error, ...props }) => (
  <input
    {...props}
    className={cn(
      "w-full px-3 py-2 rounded-md",
      "bg-background border text-foreground",
      "placeholder:text-foreground",
      "focus:outline-none focus:ring-2 focus:ring-cyan-500",
      "disabled:opacity-50 disabled:cursor-not-allowed",
      error ? "border-red-500" : "border-gray-700"
    )}
  />
);

const Select = ({ error, children, placeholder, ...props }) => (
  <select
    {...props}
    className={cn(
      "w-full px-3 py-2 rounded-md",
      "bg-background border text-foreground",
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

const Textarea = ({ error, ...props }) => (
  <textarea
    {...props}
    className={cn(
      "w-full px-3 py-2 rounded-md min-h-[100px]",
      "bg-blackground border text-foreground font-mono text-sm",
      "placeholder:text-foreground",
      "focus:outline-none focus:ring-2 focus:ring-cyan-500",
      "disabled:opacity-50 disabled:cursor-not-allowed",
      error ? "border-red-500" : "border-gray-700"
    )}
  />
);

const initialFormData = {
  instrumentId: "",
  name: "",
  type: "",
  location: "",
  manufacturer: "",
  model: "",
  installDate: "",
  status: "Active",
  description: "",
  coordinate: null,
  tankCapacity: "10000",
  oilType: "",
};

const OIL_TYPES = [
  "Crude Oil - Brent",
  "Crude Oil - WTI",
  "Diesel Fuel",
  "Heavy Fuel Oil",
  "Light Crude",
];

const InstrumentFormModal = ({
  isOpen,
  onClose,
  mode = "create",
  instrument = null,
}) => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();

  const { data: typesData, isLoading: typesLoading } = useGetInstrumentTypes();
  const { data: statusesData, isLoading: statusesLoading } = useGetInstrumentStatuses();
  const { data: locationsData, isLoading: locationsLoading } = useGetLocations();

  const createMutation = useCreateInstrument();
  const updateMutation = useUpdateInstrument();

  const types = typesData?.data || [];
  const statuses = statusesData?.data || [];
  const locations = locationsData?.data || [];

  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);

  const isEditMode = mode === "edit";
  const isLoading = createMutation.isPending || updateMutation.isPending;
  const isDropdownLoading = typesLoading || statusesLoading || locationsLoading;

  useEffect(() => {
    if (isOpen) {
      if (isEditMode && instrument) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setFormData({
          instrumentId: instrument.instrumentId || "",
          name: instrument.name || "",
          type: instrument.type || "",
          location: instrument.location || "",
          manufacturer: instrument.manufacturer || "",
          model: instrument.model || "",
          installDate: instrument.installDate
            ? instrument.installDate.substring(0, 10)
            : "",
          status: instrument.status || "Active",
          description: instrument.description || "",
          tankCapacity: instrument.tankCapacity != null ? String(instrument.tankCapacity) : "10000",
          oilType: instrument.oilType || "",
          coordinate: instrument.coordinate || null,
        });
      } else {
        setFormData({ ...initialFormData });
      }
      setErrors({});
      setSubmitError(null);
    }
  }, [isOpen, isEditMode, instrument]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleMapSelect = (coord) => {
    setFormData((prev) => ({
      ...prev,
      coordinate: coord,
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (isEditMode) {
      if (!formData.instrumentId.trim()) {
        newErrors.instrumentId = "Instrument code is required";
      } else if (!/^INS-\d{3,4}$/.test(formData.instrumentId.trim())) {
        newErrors.instrumentId = "Format must be INS-XXX or INS-XXXX (e.g., INS-001)";
      }
    }
    if (!formData.name.trim()) {
      newErrors.name = "Instrument name is required";
    }
    if (!formData.type) {
      newErrors.type = "Type is required";
    }
    if (!formData.location) {
      newErrors.location = "Location is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    setSubmitError(null);
    if (!validateForm()) return;

    const submitData = { ...formData };

    try {
      if (isEditMode) {
        await updateMutation.mutateAsync({
          instrumentId: instrument.instrumentId,
          payload: submitData,
        });
      } else {
        delete submitData.instrumentId;
        await createMutation.mutateAsync(submitData);
      }
      queryClient.invalidateQueries({ queryKey: ["Instruments"] });
      const successMsg = isEditMode
        ? INSTRUMENT_MESSAGES.UPDATE.SUCCESS
        : INSTRUMENT_MESSAGES.CREATE.SUCCESS;
      showSuccess(successMsg.title, successMsg.message);
      onClose();
    } catch (err) {
      const errorMsg = isEditMode
        ? INSTRUMENT_MESSAGES.UPDATE.ERROR
        : INSTRUMENT_MESSAGES.CREATE.ERROR;
      const message =
        err?.response?.data?.message || err?.message || errorMsg.message;
      showError(errorMsg.title, message);
      setSubmitError(message);
    }
  };

  const isValid =
    formData.name &&
    formData.type &&
    formData.location;

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      title={isEditMode ? "Edit Instrument" : "Add New Instrument"}
      description={
        isEditMode
          ? `Editing: ${instrument?.name} (${instrument?.instrumentId})`
          : "Fill in the instrument details below"
      }
      mode={mode}
      isLoading={isLoading || isDropdownLoading}
      isValid={isValid}
      size="xl"
    >
      {submitError && (
        <div className="mb-4 p-3 rounded-md bg-red-950/50 border border-red-900 text-red-400 text-sm">
          {submitError}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <FormField
          label="Instrument Code"
          required={isEditMode}
          error={isEditMode ? errors.instrumentId : null}
          hint={isEditMode ? "System ID" : "Auto-generated by system after saving"}
        >
          <Input
            type="text"
            name="instrumentId"
            value={isEditMode ? formData.instrumentId : "Auto-generated (INS-###)"}
            placeholder="Auto-generated"
            error={isEditMode ? errors.instrumentId : null}
            disabled
            readOnly
          />
        </FormField>

        <FormField label="Instrument Name" required error={errors.name}>
          <Input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter instrument name"
            error={errors.name}
          />
        </FormField>

        <FormField label="Type" required error={errors.type}>
          <Select
            name="type"
            value={formData.type}
            onChange={handleChange}
            error={errors.type}
            placeholder="Select type"
            disabled={typesLoading}
          >
            {types.map((type) => (
              <option key={type.id || type.value} value={type.value || type.name}>
                {type.label || type.name}
              </option>
            ))}
          </Select>
        </FormField>

        <FormField label="Location" required error={errors.location} hint="Type or select from list">
          <CreatableSelect
            value={formData.location}
            onChange={(val) => {
              setFormData((prev) => ({ ...prev, location: val }));
              if (errors.location) setErrors((prev) => ({ ...prev, location: null }));
            }}
            options={locations.map((loc) => ({ value: loc.value || loc.name, label: loc.value || loc.name }))}
            placeholder="e.g., South China Sea - Platform 3"
            disabled={locationsLoading}
            error={!!errors.location}
          />
        </FormField>

        <FormField label="Manufacturer" hint="Optional">
          <Input
            type="text"
            name="manufacturer"
            value={formData.manufacturer}
            onChange={handleChange}
            placeholder="e.g., Keppel Offshore, Samsung Heavy Industries"
          />
        </FormField>

        <FormField label="Model" hint="Optional">
          <Input
            type="text"
            name="model"
            value={formData.model}
            onChange={handleChange}
            placeholder="e.g., KFELS B Class, GF12000"
          />
        </FormField>

        <FormField label="Installation Date" hint="Optional">
          <Input
            type="date"
            name="installDate"
            value={formData.installDate}
            onChange={handleChange}
          />
        </FormField>

        <FormField label="Status" required>
          <Select
            name="status"
            value={formData.status}
            onChange={handleChange}
            disabled={statusesLoading}
          >
            {statuses.map((status) => (
              <option key={status.id || status.value} value={status.value || status.name}>
                {status.label || status.name}
              </option>
            ))}
          </Select>
        </FormField>
      </div>

      {/* Oil Tank Section */}
      <div className="mt-4 pt-4 border-t border-gray-700">
        <h3 className="text-sm font-semibold text-cyan-400 mb-3">Oil Tank Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Tank Capacity (Lít)" hint="Default: 10,000 Lít">
            <Input
              type="number"
              name="tankCapacity"
              value={formData.tankCapacity}
              onChange={handleChange}
              placeholder="e.g., 10000"
              min="0"
            />
          </FormField>

          <FormField label="Oil Type" hint="Optional">
            <Select
              name="oilType"
              value={formData.oilType}
              onChange={handleChange}
              placeholder="Select oil type"
            >
              {OIL_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
      </div>

      {/* Description */}
      <div className="mt-4 pt-4 border-t border-gray-700">
        <h3 className="text-sm font-semibold text-cyan-400 mb-3">Oil Tank Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField label="Tank Capacity (Lít)" hint="Default: 10,000 Lít">
            <Input
              type="number"
              name="tankCapacity"
              value={formData.tankCapacity}
              onChange={handleChange}
              placeholder="e.g., 10000"
              min="0"
            />
          </FormField>

          <FormField label="Oil Type" hint="Optional">
            <Select
              name="oilType"
              value={formData.oilType}
              onChange={handleChange}
              placeholder="Select oil type"
            >
              {OIL_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
      </div>

      <div className="mt-4">
        <FormField label="Description" hint="Optional">
          <Textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe the oil rig platform, capacity, special features..."
            className="min-h-[80px]"
          />
        </FormField>
      </div>

      <div className="mt-4">
        <FormField
          label="Pin Location on Map"
          hint={formData.coordinate ? `Lat: ${formData.coordinate.lat.toFixed(5)}, Lng: ${formData.coordinate.lng.toFixed(5)}` : "Click the map to set coordinates"}
        >
          <div className="rounded-md overflow-hidden border border-gray-700" style={{ height: 200 }}>
            <OffshoreTacticalMap
              onLocationSelect={handleMapSelect}
              center={formData.coordinate ? [formData.coordinate.lat, formData.coordinate.lng] : [12, 107]}
              zoom={formData.coordinate ? 8 : 6}
            />
          </div>
        </FormField>
      </div>
    </FormModal>
  );
};

export default InstrumentFormModal;
