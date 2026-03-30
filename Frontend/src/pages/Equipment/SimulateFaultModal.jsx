import React, { useState, useEffect } from "react";
import { AlertTriangle, Zap } from "lucide-react";
import { FormModal } from "@/components/ui/Modal";
import { useSimulateFaultEquipment } from "@/hooks/EquipmentHooks/useEquipment";
import { useNotification } from "@/components/common/NotificationStack";
import { EQUIPMENT_MESSAGES } from "@/messages/toastConstants";
import { cn } from "@/lib/utils";

/**
 * SimulateFaultModal — Inject fake sensor readings into an Equipment.
 * If readings exceed Admin-configured thresholds, real Incidents are created
 * and the linked Instrument is placed in Maintenance status automatically.
 *
 * Props:
 * - isOpen: boolean
 * - onClose: function
 * - equipment: object — { equipmentId, name, type, instrumentId? }
 */

// ─── Shared sub-components ────────────────────────────────────────────────────
const FormField = ({ label, required, error, hint, children }) => (
  <div className="space-y-1.5">
    <label className="text-sm font-medium text-gray-300">
      {label} {required && <span className="text-red-400">*</span>}
    </label>
    {children}
    {error && <p className="text-xs text-red-400">{error}</p>}
    {hint && !error && <p className="text-xs text-gray-500">{hint}</p>}
  </div>
);

const NumberInput = ({ error, ...props }) => (
  <input
    type="number"
    step="any"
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

// ─── Threshold constants (mirroring Backend defaults, visual-only) ─────────────
const DEFAULT_PRESSURE_LIMIT = 120;  // psi
const DEFAULT_TEMP_LIMIT = 90;       // °C

// ─── Main component ───────────────────────────────────────────────────────────
const SimulateFaultModal = ({ isOpen, onClose, equipment }) => {
  const { showSuccess, showError } = useNotification();
  const simulateMutation = useSimulateFaultEquipment();

  const [pressure, setPressure] = useState("");
  const [temperature, setTemperature] = useState("");
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null); // store last simulation result

  const isLoading = simulateMutation.isPending;

  // Reset state when modal opens/changes equipment
  useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPressure("");
      setTemperature("");
      setErrors({});
      setResult(null);
    }
  }, [isOpen, equipment?.equipmentId]);

  const validate = () => {
    const newErrors = {};
    const p = parseFloat(pressure);
    const t = parseFloat(temperature);

    if (pressure === "" && temperature === "") {
      newErrors.general = "Enter at least one sensor value (pressure or temperature).";
    }
    if (pressure !== "" && (isNaN(p) || p < 0)) {
      newErrors.pressure = "Pressure must be a non-negative number.";
    }
    if (temperature !== "" && (isNaN(t) || t < 0)) {
      newErrors.temperature = "Temperature must be a non-negative number.";
    }
    return newErrors;
  };

  const handleSubmit = async () => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setErrors({});

    const payload = {};
    if (pressure !== "") payload.sensor_pressure = parseFloat(pressure);
    if (temperature !== "") payload.sensor_temperature = parseFloat(temperature);

    try {
      const res = await simulateMutation.mutateAsync({
        equipmentId: equipment.equipmentId,
        payload,
      });

      const data = res?.data;
      setResult(data);

      if (data?.incidentsCreated?.length > 0) {
        showSuccess(
          EQUIPMENT_MESSAGES.SIMULATE_FAULT.INCIDENT_CREATED.title,
          EQUIPMENT_MESSAGES.SIMULATE_FAULT.INCIDENT_CREATED.message(data.incidentsCreated.length)
        );
      } else {
        showSuccess(
          EQUIPMENT_MESSAGES.SIMULATE_FAULT.NO_VIOLATION.title,
          EQUIPMENT_MESSAGES.SIMULATE_FAULT.NO_VIOLATION.message
        );
      }
    } catch (err) {
      showError(
        EQUIPMENT_MESSAGES.SIMULATE_FAULT.ERROR.title,
        err?.response?.data?.message || EQUIPMENT_MESSAGES.SIMULATE_FAULT.ERROR.message
      );
    }
  };

  const pressureVal = parseFloat(pressure);
  const tempVal = parseFloat(temperature);
  const pressureExceeds = pressure !== "" && !isNaN(pressureVal) && pressureVal > DEFAULT_PRESSURE_LIMIT;
  const tempExceeds = temperature !== "" && !isNaN(tempVal) && tempVal > DEFAULT_TEMP_LIMIT;

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      title="Fault Simulator"
      description={equipment ? `Equipment: ${equipment.name} (${equipment.equipmentId})` : ""}
      size="sm"
      onSubmit={handleSubmit}
      isLoading={isLoading}
      submitLabel="Run Simulation"
      submitVariant="warning"
    >
      {/* Warning banner */}
      <div className="flex items-start gap-2 rounded-md bg-yellow-950/50 border border-yellow-700/50 p-3 mb-4">
        <AlertTriangle className="h-4 w-4 text-yellow-400 mt-0.5 shrink-0" />
        <p className="text-xs text-yellow-300 leading-relaxed">
          Sensor readings exceeding Admin-configured thresholds (default: Pressure&nbsp;&gt;&nbsp;{DEFAULT_PRESSURE_LIMIT}&nbsp;psi, Temp&nbsp;&gt;&nbsp;{DEFAULT_TEMP_LIMIT}&nbsp;°C) will create real&nbsp;Incidents and lock the linked Instrument.
        </p>
      </div>

      {/* General validation error */}
      {errors.general && (
        <p className="text-xs text-red-400 mb-3">{errors.general}</p>
      )}

      {/* Sensor inputs */}
      <div className="space-y-4">
        <FormField
          label="Pressure (psi)"
          error={errors.pressure}
          hint={`Default threshold: ${DEFAULT_PRESSURE_LIMIT} psi — enter a higher value to trigger a PRESSURE_ANOMALY incident`}
        >
          <div className="relative">
            <NumberInput
              name="pressure"
              value={pressure}
              min={0}
              placeholder={`e.g. ${DEFAULT_PRESSURE_LIMIT + 30}`}
              onChange={(e) => {
                setPressure(e.target.value);
                if (errors.pressure || errors.general) setErrors({});
              }}
              error={errors.pressure}
              disabled={isLoading}
            />
            {pressureExceeds && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-red-400">
                +{(pressureVal - DEFAULT_PRESSURE_LIMIT).toFixed(1)} over
              </span>
            )}
          </div>
        </FormField>

        <FormField
          label="Temperature (°C)"
          error={errors.temperature}
          hint={`Default threshold: ${DEFAULT_TEMP_LIMIT} °C — enter a higher value to trigger a TEMPERATURE_ANOMALY incident`}
        >
          <div className="relative">
            <NumberInput
              name="temperature"
              value={temperature}
              min={0}
              placeholder={`e.g. ${DEFAULT_TEMP_LIMIT + 15}`}
              onChange={(e) => {
                setTemperature(e.target.value);
                if (errors.temperature || errors.general) setErrors({});
              }}
              error={errors.temperature}
              disabled={isLoading}
            />
            {tempExceeds && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-red-400">
                +{(tempVal - DEFAULT_TEMP_LIMIT).toFixed(1)} over
              </span>
            )}
          </div>
        </FormField>
      </div>

      {/* Live severity preview */}
      {(pressureExceeds || tempExceeds) && (
        <div className="mt-4 rounded-md bg-red-950/40 border border-red-700/50 p-3 space-y-1">
          <p className="text-xs font-semibold text-red-300 flex items-center gap-1">
            <Zap className="h-3.5 w-3.5" /> Predicted violations:
          </p>
          {pressureExceeds && (
            <ViolationPreview
              label="Pressure"
              reading={pressureVal}
              limit={DEFAULT_PRESSURE_LIMIT}
              unit="psi"
            />
          )}
          {tempExceeds && (
            <ViolationPreview
              label="Temperature"
              reading={tempVal}
              limit={DEFAULT_TEMP_LIMIT}
              unit="°C"
            />
          )}
        </div>
      )}

      {/* Result panel after simulation */}
      {result && (
        <SimulationResult result={result} />
      )}
    </FormModal>
  );
};

// ─── Violation preview row ────────────────────────────────────────────────────
const ViolationPreview = ({ label, reading, limit, unit }) => {
  const ratio = reading / limit;
  const severity = ratio >= 1.5 ? "FATAL" : ratio >= 1.2 ? "CRITICAL" : "WARNING";
  const colorMap = { FATAL: "text-red-400", CRITICAL: "text-orange-400", WARNING: "text-yellow-400" };
  return (
    <p className="text-xs text-gray-300">
      {label}: <span className="text-white font-medium">{reading} {unit}</span>
      {" → "}
      <span className={cn("font-semibold", colorMap[severity])}>{severity}</span>
    </p>
  );
};

// ─── Result panel ─────────────────────────────────────────────────────────────
const SimulationResult = ({ result }) => {
  const incidentCount = result?.incidentsCreated?.length ?? 0;
  return (
    <div className={cn(
      "mt-4 rounded-md border p-3 space-y-2",
      incidentCount > 0
        ? "bg-red-950/30 border-red-700/50"
        : "bg-green-950/30 border-green-700/50"
    )}>
      <p className={cn("text-xs font-semibold", incidentCount > 0 ? "text-red-300" : "text-green-300")}>
        {incidentCount > 0
          ? `⚠ ${incidentCount} incident(s) created — Instrument locked`
          : "✓ No threshold exceeded — readings stored, no incidents created"}
      </p>
      {incidentCount > 0 && result.incidentsCreated.map((inc) => (
        <div key={inc.incidentId} className="text-xs text-gray-300 pl-3 border-l border-red-700/50">
          <span className="text-white">{inc.incidentId}</span>
          {" · "}{inc.type.replace(/_/g, " ")}
          {" · "}
          <span className={cn(
            inc.severity === "FATAL" ? "text-red-400" :
            inc.severity === "CRITICAL" ? "text-orange-400" : "text-yellow-400"
          )}>{inc.severity}</span>
        </div>
      ))}
    </div>
  );
};

export default SimulateFaultModal;
