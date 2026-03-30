import React, { useEffect } from "react";
import { Anchor, User, MapPin, Building, Calendar, Wrench, UserCheck, AlertTriangle, Lock } from "lucide-react";
import { ViewModal } from "@/components/ui/Modal";
import { useGetInstrumentById } from "@/hooks/InstrumentHooks/useInstrument";
import { useNotification } from "@/components/common/NotificationStack";
import { INSTRUMENT_MESSAGES, INSTRUMENT_CONSTANTS } from "@/messages/toastConstants";
import { cn } from "@/lib/utils";
import { TooltipCommon } from "@/components/common/Tooltip";
import { Button } from "@/components/ui/button";
import OilTankGauge from "@/components/Oil/OilTankGauge";

const InstrumentDetailModal = ({
  instrumentId,
  isOpen,
  onClose,
  onEdit,
  onAssignEngineer,
  onReportFault,
  canEdit = false,
  canAssign = false,
  canReportFault = false,
}) => {
  const { showError } = useNotification();

  // TanStack Query hook - enabled when isOpen && has instrumentId
  const {
    data: instrumentData,
    isLoading,
    isError: hasDetailError,
    error: detailError,
  } = useGetInstrumentById(isOpen ? instrumentId : null);

  // Extract data from response (axios: response.data.data)
  const instrument = instrumentData?.data?.data || null;

  // Show error toast when fetch fails
  useEffect(() => {
    if (hasDetailError && detailError) {
      showError(
        INSTRUMENT_MESSAGES.DETAILS.LOAD_ERROR.title,
        detailError?.message || INSTRUMENT_MESSAGES.DETAILS.LOAD_ERROR.message
      );
    }
  }, [hasDetailError, detailError, showError]);

  // Format helpers
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
  };

  // Truncate text helper — same pattern as Audit Logs
  const truncateText = (text, maxLength = 25) => {
    if (!text || text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  // Get status badge variant
  const getStatusVariant = (status) => {
    const statusColors = INSTRUMENT_CONSTANTS.STATUS_COLORS;
    switch (status) {
      case "Active":
        return statusColors.ACTIVE;
      case "Inactive":
        return statusColors.INACTIVE;
      case "Maintenance":
        return statusColors.MAINTENANCE;
      case "Decommissioned":
        return statusColors.DECOMMISSIONED || "destructive";
      default:
        return "default";
    }
  };

  // Get role badge variant
  const getRoleVariant = (role) => {
    switch (role) {
      case "Primary":
        return "info";
      case "Support":
        return "default";
      default:
        return "default";
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <ViewModal
        isOpen={isOpen}
        onClose={onClose}
        title="Instrument Details"
        size="lg"
      >
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </ViewModal>
    );
  }

  // Wrap onEdit to pass instrument data — blocked during Maintenance lockdown
  const isMaintenanceLocked = instrument?.status === "Maintenance";
  const handleEdit = onEdit && instrument && canEdit && !isMaintenanceLocked ? () => onEdit(instrument) : undefined;

  // Handle assign engineer click — blocked during Maintenance lockdown
  const handleAssignEngineer = () => {
    if (onAssignEngineer && instrument && canAssign && !isMaintenanceLocked) {
      onAssignEngineer(instrument);
    }
  };

  return (
    <ViewModal
      isOpen={isOpen}
      onClose={onClose}
      title="Instrument Details"
      description={instrument ? `Code: ${instrument.instrumentId}` : ""}
      size="lg"
      onEdit={handleEdit}
    >
      {instrument ? (
        <>
          {/* Basic Information */}
          <ViewModal.Section title="Basic Information">
            <ViewModal.InfoGrid columns={2}>
              <ViewModal.InfoRow
                label="Instrument Code"
                value={instrument.instrumentId}
              />
              <ViewModal.InfoRow
                label="Instrument Name"
                value={
                  instrument.name?.length > 25 ? (
                    <TooltipCommon text={instrument.name} side="top">
                      <span style={{ cursor: "pointer" }}>{truncateText(instrument.name)}</span>
                    </TooltipCommon>
                  ) : instrument.name
                }
              />
              <ViewModal.InfoRow label="Type" value={instrument.type} />
              <ViewModal.InfoRow
                label="Status"
                value={
                  <ViewModal.Badge variant={getStatusVariant(instrument.status)}>
                    {instrument.status}
                  </ViewModal.Badge>
                }
              />
            </ViewModal.InfoGrid>
          </ViewModal.Section>

          {/* Location */}
          <ViewModal.Section title="Location">
            <ViewModal.InfoGrid columns={2}>
              <ViewModal.InfoRow
                label="Location"
                value={
                  instrument.location?.length > 25 ? (
                    <TooltipCommon text={instrument.location} side="top">
                      <span style={{ cursor: "pointer" }}>
                        {truncateText(instrument.location)}
                      </span>
                    </TooltipCommon>
                  ) : (
                    instrument.location
                  )
                }
              />
              <ViewModal.InfoRow
                label="Installation Date"
                value={formatDate(instrument.installDate)}
              />
            </ViewModal.InfoGrid>
          </ViewModal.Section>

          {/* Manufacturer Details */}
          {(instrument.manufacturer || instrument.model) && (
            <ViewModal.Section title="Manufacturer Details">
              <ViewModal.InfoGrid columns={2}>
                {instrument.manufacturer && (
                  <ViewModal.InfoRow
                    label="Manufacturer"
                    value={
                      instrument.manufacturer?.length > 20 ? (
                        <TooltipCommon text={instrument.manufacturer} side="top">
                          <span style={{ cursor: "pointer" }}>
                            {truncateText(instrument.manufacturer, 20)}
                          </span>
                        </TooltipCommon>
                      ) : instrument.manufacturer
                    }
                  />
                )}
                {instrument.model && (
                  <ViewModal.InfoRow label="Model" value={instrument.model} />
                )}
              </ViewModal.InfoGrid>
            </ViewModal.Section>
          )}

          {/* Maintenance Information */}
          <ViewModal.Section title="Maintenance Information">
            <ViewModal.InfoGrid columns={2}>
              <ViewModal.InfoRow
                label="Last Maintenance"
                value={formatDate(instrument.lastMaintenanceDate)}
              />
              <ViewModal.InfoRow
                label="Next Maintenance"
                value={
                  <span
                    className={cn(
                      instrument.nextMaintenanceDate &&
                        new Date(instrument.nextMaintenanceDate) < new Date()
                        ? "text-red-400"
                        : "text-green-400"
                    )}
                  >
                    {formatDate(instrument.nextMaintenanceDate)}
                  </span>
                }
              />
            </ViewModal.InfoGrid>
          </ViewModal.Section>

          {/* Description */}
          {instrument.description && (
            <ViewModal.Section title="Description">
              <p className="text-sm text-foreground bg-background p-3 rounded-lg border border-gray-800">
                {instrument.description}
              </p>
            </ViewModal.Section>
          )}

          {/* Oil Tank Section */}
          {instrument.tankCapacity > 0 && (
            <ViewModal.Section title="Oil Tank">
              <div style={{ marginBottom: "12px" }}>
                <OilTankGauge
                  currentVolume={instrument.currentOilVolume || 0}
                  capacity={instrument.tankCapacity}
                  label={instrument.name}
                  oilType={instrument.oilType}
                  barHeight="16px"
                />
              </div>
              {instrument.status === "Active" && !instrument.oilPump && (
                <p className="text-xs text-gray-500 italic mt-2">
                  No Oil Pump assigned to this instrument.
                </p>
              )}
            </ViewModal.Section>
          )}

          {/* Report Fault — Supervisor + Engineer, locked when active incident exists */}
          {canReportFault && instrument.status !== "Decommissioned" && (
            <ViewModal.Section title="Manual Fault Report">
              {isMaintenanceLocked ? (
                <div className="flex items-center gap-3 p-3 bg-gray-800/40 border border-gray-700/50 rounded-lg">
                  <Lock size={16} className="text-gray-400 shrink-0" />
                  <p className="text-sm text-gray-400">
                    Report locked — an active incident already exists for this instrument.
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-between p-3 bg-amber-950/20 border border-amber-800/30 rounded-lg">
                  <p className="text-sm text-foreground">
                    Report a fault manually for this instrument.
                  </p>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => onReportFault && onReportFault(instrument)}
                  >
                    <AlertTriangle size={14} />
                    Report Fault
                  </Button>
                </div>
              )}
            </ViewModal.Section>
          )}

          {/* Assigned Engineers */}
          <ViewModal.Section title="Assigned Engineers">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-foreground">
                {instrument.assignedEngineers?.length || 0} engineer(s) assigned
              </span>
              {canAssign && !isMaintenanceLocked && (
                <button
                  onClick={handleAssignEngineer}
                  className={cn(
                    "flex items-center gap-1 px-3 py-1.5 rounded-md text-sm",
                    "bg-cyan-600 hover:bg-cyan-700 text-white",
                    "transition-colors"
                  )}
                >
                  <UserCheck className="h-4 w-4" />
                  Manage Assignments
                </button>
              )}
              {canAssign && isMaintenanceLocked && (
                <span className="flex items-center gap-1 text-xs text-gray-400">
                  <Lock size={12} />
                  Locked during active incident
                </span>
              )}
            </div>

            {!instrument.assignedEngineers || instrument.assignedEngineers.length === 0 ? (
              <p className="text-gray-500 text-sm italic py-2">
                No engineers assigned to this instrument.
              </p>
            ) : (
              <div className="space-y-2">
                {instrument.assignedEngineers.map((engineer) => (
                  <div
                    key={engineer.id}
                    className="bg-card rounded-lg p-3 border border-border flex items-center justify-between"                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                        <User className="h-4 w-4 text-foreground" />
                      </div>
                      <div>
                        <p className="text-sm  text-foreground font-medium">
                          {engineer.name}
                        </p>
                        <p className="text-xs text-gray-500">{engineer.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <ViewModal.Badge variant={getRoleVariant(engineer.role)}>
                        {engineer.role}
                      </ViewModal.Badge>
                      <span className="text-xs text-foreground">
                        Since {formatDate(engineer.assignedAt)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ViewModal.Section>

          {/* Timestamps */}
          <ViewModal.Section title="Record Information">
            <ViewModal.InfoGrid columns={2}>
              <ViewModal.InfoRow
                label="Created At"
                value={formatDate(instrument.createdAt)}
              />
              <ViewModal.InfoRow
                label="Last Updated"
                value={formatDate(instrument.updatedAt)}
              />
            </ViewModal.InfoGrid>
          </ViewModal.Section>
        </>
      ) : (
        <div className="text-center py-8 text-gray-500">
          <Anchor className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p>Instrument not found</p>
        </div>
      )}
    </ViewModal>
  );
};

export default InstrumentDetailModal;
