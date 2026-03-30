import { Clock, User, AlertTriangle, Wrench, Package, Warehouse } from "lucide-react";
import { ViewModal } from "@/components/ui/Modal";
import { formatDateTime } from "@/utils/FormatDate";
import { IncidentStatusBadge, IncidentSeverityBadge } from "./IncidentStatusBadge";
import { INCIDENT_TYPE_LABELS } from "@/messages/incidentConstants";

const formatRootCause = (value) => {
  if (!value) return "N/A";
  return String(value)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const parseActionTakenPayload = (actionTaken) => {
  if (!actionTaken || typeof actionTaken !== "string") {
    return { rawText: actionTaken || "" };
  }

  try {
    const parsed = JSON.parse(actionTaken);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return { parsed, rawText: "" };
    }
  } catch (error) {
    // fallback to raw text rendering when old records are plain strings
  }

  return { rawText: actionTaken };
};

const IncidentDetailModal = ({ isOpen, onClose, incident }) => {
  if (!isOpen || !incident) return null;

  const { parsed: actionTakenParsed, rawText: actionTakenRaw } = parseActionTakenPayload(
    incident.actionTaken
  );

  return (
    <ViewModal
      isOpen={isOpen}
      onClose={onClose}
      title="Incident Details"
      description={`Incident ${incident.incidentId}`}
      size="lg"
    >
      {/* Basic Information */}
      <ViewModal.Section title="Basic Information">
        <ViewModal.InfoGrid columns={2}>
          <ViewModal.InfoRow 
            label="Incident ID" 
            value={
              <span className="font-mono text-blue-400">
                {incident.incidentId}
              </span>
            } 
          />
          <ViewModal.InfoRow 
            label="Type" 
            value={INCIDENT_TYPE_LABELS[incident.type] || incident.type} 
          />
          <ViewModal.InfoRow 
            label="Status" 
            value={<IncidentStatusBadge status={incident.status} />} 
          />
          <ViewModal.InfoRow 
            label="Severity" 
            value={<IncidentSeverityBadge severity={incident.severity} />} 
          />
          {incident.currentReading && (
            <>
              <ViewModal.InfoRow 
                label="Current Reading" 
                value={
                  <span className="text-red-400 font-semibold">
                    {incident.currentReading}
                  </span>
                } 
              />
              <ViewModal.InfoRow 
                label="Threshold" 
                value={incident.threshold} 
              />
            </>
          )}
        </ViewModal.InfoGrid>
      </ViewModal.Section>

      {/* Instrument */}
      <ViewModal.Section title="Instrument">
        <ViewModal.InfoGrid columns={2}>
          <ViewModal.InfoRow 
            label="Instrument Name" 
            value={incident.instrumentName} 
          />
          <ViewModal.InfoRow 
            label="Instrument ID" 
            value={
              <span className="font-mono">
                {incident.instrumentId}
              </span>
            } 
          />
        </ViewModal.InfoGrid>
      </ViewModal.Section>

      {/* Description */}
      <ViewModal.Section title="Description">
        <div className="p-3 bg-blue-500/5 rounded-lg border border-blue-500/20 leading-relaxed text-gray-200">
          {incident.description}
        </div>
      </ViewModal.Section>

      {/* Action Taken */}
      {incident.actionTaken && (
        <ViewModal.Section title="Action Taken">
          {actionTakenParsed ? (
            <div className="space-y-3">
              <div className="p-3 bg-green-500/5 rounded-lg border border-green-500/20">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <div>
                    <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Submitted By</div>
                    <div className="text-gray-100 font-medium">{actionTakenParsed.submittedBy || "N/A"}</div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Submitted At</div>
                    <div className="text-gray-100 font-medium">
                      {formatDateTime(actionTakenParsed.submittedAt) || "N/A"}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Root Cause</div>
                    <div className="text-gray-100 font-medium">{formatRootCause(actionTakenParsed.rootCause)}</div>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-green-500/5 rounded-lg border border-green-500/20">
                <div className="text-xs text-gray-500 uppercase tracking-wide mb-2">Repair Notes</div>
                <div className="text-gray-200 leading-relaxed">{actionTakenParsed.repairNotes || "N/A"}</div>
              </div>

              <div className="p-3 bg-green-500/5 rounded-lg border border-green-500/20">
                <div className="text-xs text-gray-500 uppercase tracking-wide mb-2">Equipment & Parts Used</div>
                {Array.isArray(actionTakenParsed.equipment) && actionTakenParsed.equipment.length > 0 ? (
                  <div className="space-y-2">
                    {actionTakenParsed.equipment.map((item, index) => (
                      <div
                        key={`${item.id || index}-${item.equipment || "eq"}`}
                        className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-700/50"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2 text-gray-100 font-medium">
                            <Package size={14} />
                            <span>{item.equipment || "Unknown Equipment"}</span>
                          </div>
                          <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-blue-500/10 text-blue-300 border border-blue-500/30">
                            Qty: {item.qty || 0}
                          </span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-2 text-xs text-gray-400">
                          <Warehouse size={13} />
                          <span>Warehouse: {item.warehouse || "N/A"}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-gray-400 text-sm">No equipment usage recorded.</div>
                )}
              </div>
            </div>
          ) : (
            <div className="p-3 bg-green-500/5 rounded-lg border border-green-500/20 leading-relaxed text-gray-200 whitespace-pre-wrap">
              {actionTakenRaw}
            </div>
          )}
        </ViewModal.Section>
      )}

      {/* Timeline */}
      <ViewModal.Section title="Timeline">
        <div className="space-y-4">
          {/* Created */}
          <div className="flex gap-3">
            <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-red-500/20 rounded-lg text-red-400">
              <AlertTriangle size={20} />
            </div>
            <div>
              <div className="text-sm font-medium text-gray-200">Incident Created</div>
              <div className="text-xs text-gray-500 mt-0.5">
                {formatDateTime(incident.createdAt)}
              </div>
            </div>
          </div>

          {/* Acknowledged */}
          {incident.acknowledgedAt && (
            <div className="flex gap-3">
              <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-amber-500/20 rounded-lg text-amber-400">
                <User size={20} />
              </div>
              <div>
                <div className="text-sm font-medium text-gray-200">Acknowledged</div>
                <div className="text-xs text-gray-500 mt-0.5">
                  {formatDateTime(incident.acknowledgedAt)} by {incident.acknowledgedByName}
                </div>
              </div>
            </div>
          )}

          {/* Resolved */}
          {incident.resolvedAt && (
            <div className="flex gap-3">
              <div className="flex-shrink-0 w-10 h-10 flex items-center justify-center bg-green-500/20 rounded-lg text-green-400">
                <Wrench size={20} />
              </div>
              <div>
                <div className="text-sm font-medium text-gray-200">Resolved</div>
                <div className="text-xs text-gray-500 mt-0.5">
                  {formatDateTime(incident.resolvedAt)} by {incident.resolvedByName}
                </div>
              </div>
            </div>
          )}
        </div>
      </ViewModal.Section>
    </ViewModal>
  );
};

export default IncidentDetailModal;
