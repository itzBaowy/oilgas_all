import React, { useState, useEffect } from "react";
import { Fuel, AlertCircle } from "lucide-react";
import { FormModal } from "@/components/ui/Modal";
import { FilterSelect } from "@/components/common/FilterSelect";
import {
  useGetUnassignedOilPumps,
  useGetInstrumentsWithoutOilPump,
  useAssignOilPump,
} from "@/hooks/SupervisorHooks/useOilTransaction";

const AssignOilPumpModal = ({ isOpen, onClose }) => {
  const [selectedPumpId, setSelectedPumpId] = useState("");
  const [selectedInstrumentId, setSelectedInstrumentId] = useState("");
  const [error, setError] = useState(null);

  // Fetch unassigned oil pumps - refetch every time modal opens
  const { data: pumpsData, isLoading: pumpsLoading, refetch: refetchPumps } = useGetUnassignedOilPumps();
  const {
    data: instrumentsData,
    isLoading: instrumentsLoading,
    refetch: refetchInstruments,
  } = useGetInstrumentsWithoutOilPump();
  const assignMutation = useAssignOilPump();

  // Extract data arrays
  const unassignedPumps = pumpsData?.data || [];
  const instruments = instrumentsData?.data || [];

  // Reset state and refetch data when modal opens
  useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedPumpId("");
      setSelectedInstrumentId("");
      setError(null);
      refetchPumps();
      refetchInstruments();
    }
  }, [isOpen, refetchPumps, refetchInstruments]);

  const isLoading = assignMutation.isPending;
  const isValid = !!selectedPumpId && !!selectedInstrumentId;

  const handleSubmit = async () => {
    if (!isValid) return;
    setError(null);

    try {
      await assignMutation.mutateAsync({
        equipmentId: selectedPumpId,
        instrumentId: selectedInstrumentId,
      });
      onClose();
    } catch (err) {
      const message =
        err?.response?.data?.message || "Failed to assign oil pump.";
      setError(message);
    }
  };

  // Get selected pump details for preview
  const selectedPump = unassignedPumps.find(
    (p) => p.id === selectedPumpId || p.equipmentId === selectedPumpId
  );

  // Prepare pump options for FilterSelect
  const pumpOptions = unassignedPumps.map((pump) => ({
    value: pump.equipmentId || pump.id,
    label: `${pump.equipmentId} - ${pump.name}`,
  }));

  // Prepare instrument options for FilterSelect
  const instrumentOptions = instruments.map((inst) => ({
    value: inst.instrumentId || inst.id,
    label: `${inst.instrumentId} - ${inst.name}`,
  }));

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      title="Assign Oil Pump to Instrument"
      description="Select an unassigned Oil Pump and an Instrument to assign it to."
      mode="create"
      isLoading={isLoading || pumpsLoading || instrumentsLoading}
      isValid={isValid}
      submitText="Assign"
      size="md"
    >
      {/* Error Alert */}
      {error && (
        <div className="mb-4 p-3 rounded-md bg-red-950/50 border border-red-900 text-red-400 text-sm flex items-center gap-2">
          <AlertCircle className="h-4 w-4 flex-shrink-0" />
          {error}
        </div>
      )}

      {/* Oil Pump Select */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-300 mb-2">
          <Fuel className="inline h-4 w-4 mr-1" />
          Oil Pump (Unassigned)
        </label>
        <FilterSelect
          value={selectedPumpId}
          onValueChange={setSelectedPumpId}
          placeholder="-- Select Oil Pump --"
          options={pumpOptions}
          showAllOption={false}
        />
        {unassignedPumps.length === 0 && !pumpsLoading && (
          <p className="mt-1 text-xs text-yellow-500">
            No unassigned Oil Pumps available.
          </p>
        )}
      </div>

      {/* Pump Details Preview */}
      {selectedPump && (
        <div className="mb-4 p-3 rounded-lg bg-gray-800/50 border border-gray-700 text-sm">
          <p className="text-gray-400">
            <span className="text-gray-300 font-medium">Status:</span>{" "}
            {selectedPump.status}
          </p>
          {selectedPump.specifications?.extractionRate && (
            <p className="text-gray-400 mt-1">
              <span className="text-gray-300 font-medium">Extraction Rate:</span>{" "}
              {selectedPump.specifications.extractionRate} L/cycle
            </p>
          )}
        </div>
      )}

      {/* Instrument Select */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Instrument
        </label>
        <FilterSelect
          value={selectedInstrumentId}
          onValueChange={setSelectedInstrumentId}
          placeholder="-- Select Instrument --"
          options={instrumentOptions}
          showAllOption={false}
        />
        {instruments.length === 0 && !instrumentsLoading && (
          <p className="mt-1 text-xs text-yellow-500">
            No eligible Instrument available (all instruments already have an Oil Pump).
          </p>
        )}
      </div>
    </FormModal>
  );
};

export default AssignOilPumpModal;
