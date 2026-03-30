import React, { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { User, UserPlus, X, UserCheck, AlertCircle } from "lucide-react";
import { FormModal } from "@/components/ui/Modal";
import {
  useGetEngineers,
  useAssignEngineer,
  useRemoveEngineerAssignment,
} from "@/hooks/InstrumentHooks/useInstrument";
import { useNotification } from "@/components/common/NotificationStack";
import { INSTRUMENT_MESSAGES, INSTRUMENT_CONSTANTS } from "@/messages/toastConstants";
import { cn } from "@/lib/utils";

/**
 * AssignEngineerModal - Modal để gán/hủy gán Engineer cho Instrument
 * 
 * Props:
 * - isOpen: boolean - Modal open state
 * - onClose: function - Close handler
 * - instrument: object - Instrument data (includes assignedEngineers array)
 */
const AssignEngineerModal = ({ isOpen, onClose, instrument }) => {
  const queryClient = useQueryClient();
  const { showSuccess, showError, showWarning } = useNotification();

  // TanStack Query hooks
  const {
    data: engineersData,
    isLoading: engineersLoading,
    isError: engineersError,
  } = useGetEngineers();
  const assignMutation = useAssignEngineer();
  const removeMutation = useRemoveEngineerAssignment();

  // Extract data - handle various API response structures
  const extractEngineers = () => {
    if (!engineersData) return [];
    // Try different possible structures
    if (Array.isArray(engineersData)) return engineersData;
    if (Array.isArray(engineersData.data?.data?.items)) return engineersData.data.data.items;
    if (Array.isArray(engineersData.data?.data)) return engineersData.data.data;
    if (Array.isArray(engineersData.data?.items)) return engineersData.data.items;
    if (Array.isArray(engineersData.data)) return engineersData.data;
    return [];
  };
  const allEngineers = extractEngineers();
  const [localAssignedEngineers, setLocalAssignedEngineers] = useState([]);

  // Local state for new assignment
  const [selectedEngineerId, setSelectedEngineerId] = useState("");
  const [selectedRole, setSelectedRole] = useState("Support");
  const [error, setError] = useState(null);

  const isLoading = assignMutation.isPending || removeMutation.isPending;

  // Filter out already assigned engineers
  const availableEngineers = allEngineers.filter(
    (eng) => !localAssignedEngineers.some((assigned) => assigned.id === eng.id)
  );

  // Reset state when modal opens
  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedEngineerId("");
      setSelectedRole("Support");
      setError(null);
      setLocalAssignedEngineers(instrument?.assignedEngineers || []);
    }
  }, [isOpen, instrument?.assignedEngineers]);

  // Check if there's already a Primary engineer
  const hasPrimaryEngineer = localAssignedEngineers.some((eng) => eng.role === "Primary");

  // Handle assign new engineer
  const handleAssign = async () => {
    if (!selectedEngineerId) {
      setError("Please select an engineer");
      return;
    }

    // Warn if trying to assign another Primary
    if (selectedRole === "Primary" && hasPrimaryEngineer) {
      showWarning(
        INSTRUMENT_MESSAGES.ASSIGN.PRIMARY_EXISTS.title,
        INSTRUMENT_MESSAGES.ASSIGN.PRIMARY_EXISTS.message
      );
      return;
    }

    setError(null);

    try {
      const assignResponse = await assignMutation.mutateAsync({
        instrumentId: instrument.instrumentId,
        engineerId: selectedEngineerId,
        role: selectedRole,
      });

      const selectedEngineer = allEngineers.find((eng) => eng.id === selectedEngineerId);
      const assignedFromApi = assignResponse?.data?.data || assignResponse?.data;
      const newAssignment = {
        id: assignedFromApi?.id || selectedEngineerId,
        name:
          assignedFromApi?.name ||
          selectedEngineer?.name ||
          selectedEngineer?.fullName ||
          selectedEngineer?.email ||
          "Unknown",
        email: assignedFromApi?.email || selectedEngineer?.email || "",
        role: assignedFromApi?.role || selectedRole,
        assignedAt: assignedFromApi?.assignedAt || new Date().toISOString(),
      };

      setLocalAssignedEngineers((prev) => {
        if (prev.some((eng) => eng.id === newAssignment.id)) return prev;
        return [...prev, newAssignment];
      });

      // Invalidate cache
      queryClient.invalidateQueries({ queryKey: ["Instruments"] });
      queryClient.invalidateQueries({ queryKey: ["Instrument", instrument.instrumentId] });

      // Show success
      showSuccess(
        INSTRUMENT_MESSAGES.ASSIGN.SUCCESS.title,
        INSTRUMENT_MESSAGES.ASSIGN.SUCCESS.message
      );

      // Reset form
      setSelectedEngineerId("");
      setSelectedRole("Support");
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        INSTRUMENT_MESSAGES.ASSIGN.ERROR.message;
      showError(INSTRUMENT_MESSAGES.ASSIGN.ERROR.title, message);
      setError(message);
    }
  };

  // Handle remove engineer
  const handleRemove = async (engineerId) => {
    try {
      await removeMutation.mutateAsync({
        instrumentId: instrument.instrumentId,
        engineerId: engineerId,
      });

      setLocalAssignedEngineers((prev) => prev.filter((eng) => eng.id !== engineerId));

      // Invalidate cache
      queryClient.invalidateQueries({ queryKey: ["Instruments"] });
      queryClient.invalidateQueries({ queryKey: ["Instrument", instrument.instrumentId] });

      // Show success
      showSuccess(
        INSTRUMENT_MESSAGES.ASSIGN.REMOVE_SUCCESS.title,
        INSTRUMENT_MESSAGES.ASSIGN.REMOVE_SUCCESS.message
      );
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        INSTRUMENT_MESSAGES.ASSIGN.REMOVE_ERROR.message;
      showError(INSTRUMENT_MESSAGES.ASSIGN.REMOVE_ERROR.title, message);
    }
  };

  // Get role badge color
  const getRoleBadgeClass = (role) => {
    switch (role) {
      case "Primary":
        return "bg-cyan-600 text-white";
      case "Support":
        return "bg-gray-600 text-gray-200";
      default:
        return "bg-gray-700 text-gray-300";
    }
  };

  if (!instrument) return null;

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={onClose}
      title="Manage Engineer Assignments"
      description={`${instrument.name} (${instrument.instrumentId})`}
      mode="create"
      isLoading={isLoading || engineersLoading}
      isValid={true}
      submitText="Done"
      size="lg"
    >
      {/* Error Alert */}
      {error && (
        <div className="mb-4 p-3 rounded-md bg-red-950/50 border border-red-900 text-red-400 text-sm flex items-center gap-2">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      )}

      {/* Current Assignments */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
          <UserCheck className="h-4 w-4" />
          Currently Assigned ({localAssignedEngineers.length})
        </h4>

        {localAssignedEngineers.length === 0 ? (
          <p className="text-foreground text-sm italic py-3 px-4 bg-gray-900 rounded-lg border border-gray-800">
            No engineers assigned yet
          </p>
        ) : (
          <div className="space-y-2">
            {localAssignedEngineers.map((engineer) => (
              <div
                key={engineer.id}
                className={cn(
                  "flex items-center justify-between p-3 rounded-lg",
                  "bg-background border border-gray-800"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-background rounded-full flex items-center justify-center">
                    <User className="h-4 w-4 text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm text-foreground font-medium">{engineer.name}</p>
                    <p className="text-xs text-foreground">{engineer.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "px-2 py-0.5 rounded text-xs font-medium",
                      getRoleBadgeClass(engineer.role)
                    )}
                  >
                    {engineer.role}
                  </span>
                  <button
                    onClick={() => handleRemove(engineer.id)}
                    disabled={isLoading}
                    className={cn(
                      "p-1.5 rounded-md transition-colors",
                      "text-gray-400 hover:text-red-400 hover:bg-red-950/50",
                      "disabled:opacity-50 disabled:cursor-not-allowed"
                    )}
                    title="Remove assignment"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add New Assignment */}
      <div className="border-t border-gray-800 pt-6">
        <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
          <UserPlus className="h-4 w-4" />
          Add Engineer
        </h4>

        {engineersError ? (
          <p className="text-red-400 text-sm py-3 px-4 bg-red-950/20 rounded-lg border border-red-900/50">
            Unable to load engineer list. Please check your permission (VIEW_USER or ALL) and try again.
          </p>
        ) : availableEngineers.length === 0 ? (
          <p className="text-gray-500 text-sm italic py-3 px-4 bg-background rounded-lg border-border">
            All engineers are already assigned
          </p>
        ) : (
          <div className="flex gap-3">
            {/* Engineer Select */}
            <div className="flex-1">
              <select
                value={selectedEngineerId}
                onChange={(e) => setSelectedEngineerId(e.target.value)}
                disabled={isLoading || engineersLoading}
                className={cn(
                  "w-full px-3 py-2 rounded-md",
                  "bg-gray-900 border border-gray-700 text-white",
                  "focus:outline-none focus:ring-2 focus:ring-cyan-500",
                  "disabled:opacity-50 disabled:cursor-not-allowed"
                )}
              >
                <option value="">Select engineer...</option>
                {availableEngineers.map((engineer) => {
                  const displayName = engineer.name || engineer.fullName || engineer.email || "Unknown";
                  const subtitle = engineer.specialization || "General";
                  return (
                    <option key={engineer.id} value={engineer.id}>
                      {displayName} - {subtitle}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Role Select */}
            <div className="w-32">
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                disabled={isLoading}
                className={cn(
                  "w-full px-3 py-2 rounded-md",
                  "bg-gray-900 border border-gray-700 text-white",
                  "focus:outline-none focus:ring-2 focus:ring-cyan-500",
                  "disabled:opacity-50 disabled:cursor-not-allowed"
                )}
              >
                {INSTRUMENT_CONSTANTS.ASSIGNMENT_ROLES.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            {/* Add Button */}
            <button
              onClick={handleAssign}
              disabled={!selectedEngineerId || isLoading}
              className={cn(
                "px-4 py-2 rounded-md flex items-center gap-2",
                "bg-cyan-600 hover:bg-cyan-700 text-white",
                "transition-colors",
                "disabled:opacity-50 disabled:cursor-not-allowed"
              )}
            >
              <UserPlus className="h-4 w-4" />
              Add
            </button>
          </div>
        )}

        {/* Primary engineer hint */}
        {hasPrimaryEngineer && selectedRole === "Primary" && (
          <p className="text-sm text-yellow-400 mt-2 flex items-center gap-1">
            <AlertCircle className="h-4 w-4" />
            A Primary engineer is already assigned. Only one Primary is allowed.
          </p>
        )}
      </div>
    </FormModal>
  );
};

export default AssignEngineerModal;
