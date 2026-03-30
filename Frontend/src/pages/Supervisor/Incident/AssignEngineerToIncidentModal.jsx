import { useState } from "react";
import {
  UserPlus,
  HardHat,
  CheckCircle2,
  AlertCircle,
  CircleDot,
} from "lucide-react";
import { FormModal } from "@/components/ui/Modal";
import { useGetAvailableEngineers } from "@/hooks/SupervisorHooks/useIncident";
import {
  IncidentStatusBadge,
  IncidentSeverityBadge,
} from "./IncidentStatusBadge";

const AssignEngineerToIncidentModal = ({
  isOpen,
  onClose,
  incident,
  onAssign,
  isLoading,
}) => {
  const [selectedEngineerId, setSelectedEngineerId] = useState(null);

  const { data: engineerData, isLoading: isLoadingEngineers } =
    useGetAvailableEngineers(isOpen ? incident?.id : null);

  if (!isOpen || !incident) return null;

  const engineers = engineerData?.engineers || [];

  const handleAssign = () => {
    if (!selectedEngineerId) return;
    onAssign({
      incidentId: incident.id,
      engineerId: selectedEngineerId,
    });
  };

  // Group engineers by priority label
  const groupedEngineers = [
    {
      label: "On This Rig - Available",
      items: engineers.filter((e) => e.priority === 1),
    },
    {
      label: "Available",
      items: engineers.filter((e) => e.priority === 2),
    },
    {
      label: "On This Rig - Busy",
      items: engineers.filter((e) => e.priority === 3),
    },
    {
      label: "Busy",
      items: engineers.filter((e) => e.priority === 4),
    },
  ].filter((group) => group.items.length > 0);

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleAssign}
      title="Assign Engineer to Incident"
      description={`Incident ${incident.incidentId || incident.id} on ${
        incident.instrumentName
      }`}
      mode="create"
      isLoading={isLoading}
      isValid={!!selectedEngineerId}
      submitText="Assign Engineer"
      size="md"
    >
      {/* Incident Info */}
      <div className="mb-5 p-4 bg-blue-500/5 rounded-lg border border-blue-500/20">
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <span className="block text-xs text-gray-400 uppercase font-semibold">
              Severity
            </span>
            <div className="mt-1">
              <IncidentSeverityBadge severity={incident.severity} />
            </div>
          </div>
          <div>
            <span className="block text-xs text-gray-400 uppercase font-semibold">
              Status
            </span>
            <div className="mt-1">
              <IncidentStatusBadge status={incident.status} />
            </div>
          </div>
        </div>
      </div>

      {/* Engineers List */}
      <div>
        <label className="block text-sm font-medium text-gray-200 mb-3">
          Select Engineer <span className="text-red-400">*</span>
        </label>

        {isLoadingEngineers ? (
          <div className="text-center py-8 text-gray-500">
            Loading available engineers...
          </div>
        ) : engineers.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <AlertCircle size={32} className="mx-auto mb-3 text-gray-600" />
            <p>No engineers available in the system.</p>
          </div>
        ) : (
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {groupedEngineers.map((group) => (
              <div key={group.label}>
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-2 py-2 mt-2 first:mt-0">
                  {group.label}
                </div>
                {group.items.map((eng) => (
                  <button
                    key={eng.id}
                    onClick={() => setSelectedEngineerId(eng.id)}
                    type="button"
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg border transition-all text-left ${
                      selectedEngineerId === eng.id
                        ? "bg-blue-900/40 border-blue-500"
                        : "bg-gray-900 border-gray-800 hover:border-blue-500 hover:bg-gray-800/50"
                    }`}
                  >
                    {/* Radio Dot */}
                    <div
                      className={`flex-shrink-0 w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        selectedEngineerId === eng.id
                          ? "border-blue-500"
                          : "border-gray-600"
                      }`}
                    >
                      {selectedEngineerId === eng.id && (
                        <div className="w-2 h-2 rounded-full bg-blue-500" />
                      )}
                    </div>

                    {/* Engineer Info */}
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-100 truncate">
                        {eng.fullName}
                      </div>
                      <div className="text-xs text-gray-500 truncate">
                        {eng.email}
                      </div>
                    </div>

                    {/* Tags */}
                    <div className="flex gap-1.5 flex-shrink-0">
                      {eng.isAssignedToRig && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-900/40 text-blue-300 border border-blue-800">
                          <HardHat size={10} />
                          Rig
                        </span>
                      )}
                      {eng.isBusy ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-900/40 text-amber-300 border border-amber-800">
                          <CircleDot size={10} />
                          Busy
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-900/40 text-green-300 border border-green-800">
                          <CheckCircle2 size={10} />
                          Free
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            ))}
          </div>
        )}

        {selectedEngineerId &&
          engineers.find((e) => e.id === selectedEngineerId)?.isBusy && (
            <div className="mt-3 p-2.5 bg-amber-500/10 border border-amber-500/30 rounded-lg text-xs text-amber-300">
              ⚠️ This engineer is currently handling another incident. Proceed
              with caution.
            </div>
          )}
      </div>
    </FormModal>
  );
};

export default AssignEngineerToIncidentModal;
