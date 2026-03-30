import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Anchor, MapPin, Users, Loader2 } from "lucide-react";
import { BaseModal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";
import { useDecommissionInstrument } from "@/hooks/InstrumentHooks/useInstrument";
import { useNotification } from "@/components/common/NotificationStack";
import { INSTRUMENT_MESSAGES } from "@/messages/toastConstants";
import { cn } from "@/lib/utils";

/**
 * InstrumentDecommissionModal
 *
 * Custom modal using BaseModal for full layout control.
 * Oil rig platforms are never "deleted" — they are decommissioned (status change).
 * All historical data (maintenance, incidents, engineers) is preserved.
 */
const InstrumentDecommissionModal = ({ isOpen, onClose, instrument }) => {
  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotification();
  const [reason, setReason] = useState("");

  const decommissionMutation = useDecommissionInstrument();
  const isLoading = decommissionMutation.isPending;

  const handleConfirm = async () => {
    if (!instrument?.instrumentId || isLoading) return;

    try {
      await decommissionMutation.mutateAsync({
        instrumentId: instrument.instrumentId,
        reason: reason.trim() || "No reason provided",
      });

      queryClient.invalidateQueries({ queryKey: ["Instruments"] });

      showSuccess(
        INSTRUMENT_MESSAGES.DECOMMISSION.SUCCESS.title,
        INSTRUMENT_MESSAGES.DECOMMISSION.SUCCESS.message
      );

      setReason("");
      onClose();
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        INSTRUMENT_MESSAGES.DECOMMISSION.ERROR.message;
      showError(INSTRUMENT_MESSAGES.DECOMMISSION.ERROR.title, message);
    }
  };

  const handleClose = () => {
    if (isLoading) return;
    setReason("");
    onClose();
  };

  if (!instrument) return null;

  return (
    <BaseModal isOpen={isOpen} onClose={handleClose} size="md" closeOnOverlayClick={!isLoading}>
      {/* Header */}
      <BaseModal.Header>
        <div className="flex items-center gap-3">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-amber-900/30 flex items-center justify-center">
            <AlertTriangle className="h-5 w-5 text-amber-400" />
          </div>
          <div>
            <BaseModal.Title>Decommission Platform</BaseModal.Title>
            <BaseModal.Description>
              This action will mark the platform as no longer operational.
            </BaseModal.Description>
          </div>
        </div>
      </BaseModal.Header>

      {/* Body */}
      <BaseModal.Body maxHeight="none">
        {/* Instrument Info Card */}
        <div className="rounded-lg border border-gray-700 bg-background p-4 mb-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-9 h-9 rounded-lg bg-cyan-900/40 flex items-center justify-center">
              <Anchor className="h-4 w-4 text-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-foreground font-semibold text-base">{instrument.name}</h4>
              <p className="text-gray-400 text-sm mt-0.5">{instrument.instrumentId}</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
                {instrument.type && (
                  <span className="text-xs text-gray-400">
                    <span className="text-gray-500">Type:</span> {instrument.type}
                  </span>
                )}
                {instrument.location && (
                  <span className="text-xs text-gray-400 flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-gray-500" />
                    {instrument.location}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Engineer warning */}
          {instrument.assignedEngineers?.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-700/50 flex items-center gap-2">
              <Users className="h-4 w-4 text-amber-400 flex-shrink-0" />
              <span className="text-sm text-amber-400">
                {instrument.assignedEngineers.length} engineer(s) currently assigned
              </span>
            </div>
          )}
        </div>

        {/* Reason textarea */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-foreground mb-2">
            Reason for decommission
            <span className="text-foreground font-normal ml-1">(optional)</span>
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g., End of operational life, regulatory compliance, structural integrity concerns..."
            className={cn(
              "w-full p-3 rounded-lg text-sm resize-none",
              "bg-background border border-gray-700",
              "text-gray-200 placeholder-gray-500",
              "focus:outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/30",
              "transition-colors duration-200"
            )}
            rows={3}
          />
        </div>

        {/* Info notice */}
        <div className="rounded-lg bg-background border border-gray-700/50 px-4 py-3">
          <p className="text-xs text-gray-400 leading-relaxed">
            <span className="text-amber-400 font-medium">Note:</span>{" "}
            This platform will be marked as <span className="text-white font-medium">"Decommissioned"</span>.
            All historical data including maintenance records, incident logs, and engineer assignments will be preserved for compliance and audit purposes.
          </p>
        </div>
      </BaseModal.Body>

      {/* Footer */}
      <BaseModal.Footer>
        <Button
          type="button"
          variant="ghost"
          onClick={handleClose}
          disabled={isLoading}
          className="text-gray-300 hover:text-white hover:bg-gray-800"
        >
          Cancel
        </Button>
        <Button
          type="button"
          variant="warning"
          onClick={handleConfirm}
          disabled={isLoading}
          className="min-w-[160px]"
        >
          {isLoading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
          Decommission Platform
        </Button>
      </BaseModal.Footer>
    </BaseModal>
  );
};

export default InstrumentDecommissionModal;
