import { useFormik } from "formik";
import { FormModal } from "@/components/ui/Modal";
import { FilterSelect } from "@/components/common/FilterSelect";
import { incidentResponseSchema } from "@/validation/IncidentValidation";
import { INCIDENT_STATUS } from "@/messages/incidentConstants";
import { IncidentStatusBadge, IncidentSeverityBadge } from "./IncidentStatusBadge";
import { Wrench, Package, User, Clock } from "lucide-react";

const parseActionTakenPayload = (actionTaken) => {
  if (!actionTaken || typeof actionTaken !== "string") return null;

  try {
    const parsed = JSON.parse(actionTaken);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed;
    }
  } catch (error) {
    return null;
  }

  return null;
};

const formatRootCause = (value) => {
  if (!value) return "N/A";
  return String(value)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const IncidentResponseModal = ({ isOpen, onClose, incident, onSubmit, isLoading }) => {
  const engineerSubmission = parseActionTakenPayload(incident?.actionTaken);

  const formik = useFormik({
    initialValues: {
      status: INCIDENT_STATUS.RESOLVED,
    },
    validationSchema: incidentResponseSchema,
    enableReinitialize: true,
    onSubmit: (values) => {
      if (!incident) return;
      onSubmit({
        incidentId: incident.id,
        ...values,
      });
    },
  });

  if (!isOpen || !incident) return null;

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleString();
  };

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={() => formik.handleSubmit()}
      title="Respond to Incident"
      description={`Incident ${incident.incidentId} on ${incident.instrumentName}`}
      mode="edit"
      isLoading={isLoading}
      isValid={formik.isValid}
      submitText="Submit Response"
      size="lg"
    >
      {/* ── Incident Info ───────────────────────────────────────────── */}
      <div className="mb-6 p-4 bg-blue-500/5 rounded-lg border border-blue-500/20">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="block text-xs text-gray-400 uppercase font-semibold">Instrument</span>
            <div className="mt-1 text-gray-200">{incident.instrumentName}</div>
          </div>
          <div>
            <span className="block text-xs text-gray-400 uppercase font-semibold">Status</span>
            <div className="mt-1">
              <IncidentStatusBadge status={incident.status} />
            </div>
          </div>
          <div>
            <span className="block text-xs text-gray-400 uppercase font-semibold">Severity</span>
            <div className="mt-1">
              <IncidentSeverityBadge severity={incident.severity} />
            </div>
          </div>
          <div>
            <span className="block text-xs text-gray-400 uppercase font-semibold">Created</span>
            <div className="mt-1 text-gray-200">{formatDate(incident.createdAt)}</div>
          </div>
        </div>
      </div>

      {/* Engineer Submission Section */}
      <div className="flex items-center justify-center mb-6 mt-2">
        <div className="h-px bg-gray-800 flex-1"></div>
        <span className="px-4 text-[10px] font-semibold text-gray-500 uppercase tracking-widest">
          Engineer Submission
        </span>
        <div className="h-px bg-gray-800 flex-1"></div>
      </div>

      <div className="mb-8 p-5 bg-gray-900/40 rounded-lg border border-gray-800/60">
        {engineerSubmission ? (
          <>
            <div className="mb-6">
              <span className="block text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-2">Root Cause</span>
              <span className="inline-flex items-center px-3 py-1.5 rounded-md text-xs font-semibold bg-gray-800/80 text-gray-200 border border-gray-700/50">
                {formatRootCause(engineerSubmission.rootCause)}
              </span>
            </div>

            <div className="mb-6">
              <span className="block text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-2">Repair Note</span>
              <div className="p-4 rounded-lg bg-gray-900/50 text-sm text-gray-300 leading-relaxed font-medium">
                {engineerSubmission.repairNotes || "N/A"}
              </div>
            </div>

            <div className="mb-6">
              <span className="block text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-3">Equipment & Parts Used</span>
              {Array.isArray(engineerSubmission.equipment) && engineerSubmission.equipment.length > 0 ? (
                <div className="space-y-2.5">
                  {engineerSubmission.equipment.map((part, idx) => (
                    <div
                      key={`${part.id || idx}-${part.equipment || "equipment"}`}
                      className="flex items-center p-3 rounded-xl bg-gray-900/40 border border-gray-800/60"
                    >
                      <div className="w-10 h-10 rounded-lg bg-sky-500/10 flex items-center justify-center mr-4">
                        <Package className="w-5 h-5 text-sky-400" />
                      </div>
                      <div className="flex-1">
                        <div className="text-[10px] text-gray-500 mb-0.5">{part.warehouse || "N/A"}</div>
                        <div className="flex items-center gap-1.5 text-sm font-bold text-gray-200">
                          <Wrench className="w-3.5 h-3.5 text-gray-500" />
                          {part.equipment || "Unknown equipment"}
                        </div>
                      </div>
                      <div className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-sky-500/10 text-sky-400 border border-sky-500/20">
                        x{part.qty || 0}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-3 rounded-lg bg-gray-900/50 text-sm text-gray-400">No equipment usage recorded.</div>
              )}
            </div>

            <div className="pt-4 mt-2 border-t border-gray-800/60 flex justify-between items-center text-[13px] text-gray-400 font-medium">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4" />
                <span>{engineerSubmission.submittedBy || "N/A"}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                <span>{formatDate(engineerSubmission.submittedAt)}</span>
              </div>
            </div>
          </>
        ) : (
          <div className="p-4 rounded-lg bg-gray-900/50 text-sm text-gray-300 leading-relaxed font-medium whitespace-pre-wrap">
            {incident.actionTaken || "No engineer submission available."}
          </div>
        )}
      </div>

      {/* Supervisor Action Separator */}
      <div className="flex items-center justify-center mb-6">
        <div className="h-px bg-gray-800 flex-1"></div>
        <span className="px-4 text-[10px] font-semibold text-gray-500 uppercase tracking-widest">
          Supervisor Action
        </span>
        <div className="h-px bg-gray-800 flex-1"></div>
      </div>

      {/* Form Fields */}
      <form className="space-y-5">
          {/* Resolution Status */}
          <div>
            <label className="block text-sm font-medium text-gray-200 mb-2">
              Resolution Status <span className="text-red-400">*</span>
            </label>
            <FilterSelect
              value={formik.values.status}
              onValueChange={(value) => formik.setFieldValue("status", value)}
              placeholder="Select resolution status"
              options={[
                { value: INCIDENT_STATUS.PENDING_VERIFICATION, label: "Pending Verification" },
                { value: INCIDENT_STATUS.RESOLVED, label: "Resolved" },
              ]}
              disabled={isLoading}
              showAllOption={false}
            />
            {formik.touched.status && formik.errors.status && (
              <span className="block mt-1.5 text-xs text-red-400">
                {formik.errors.status}
              </span>
            )}
          </div>

      </form>
    </FormModal>
  );
};

export default IncidentResponseModal;