import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Wrench,
  FileText,
  Plus,
  Minus,
  PlayCircle,
} from "lucide-react";
import { BaseModal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/button";
import { FilterSelect } from "@/components/common/FilterSelect";
import { useGetWarehouses } from "@/hooks/AdminHooks/useWarehouse";
import { useGetInventory } from "@/hooks/SupervisorHooks/useWarehouseInventory";
import {
  SEVERITY_TAILWIND,
  STATUS_TAILWIND,
  ROOT_CAUSE_OPTIONS,
} from "@/const/taskConstants";
import * as S from "./styles/TaskDetailsModal.styled";

const parseActionTakenPayload = (actionTaken) => {
  if (!actionTaken || typeof actionTaken !== "string") return null;

  try {
    const parsed = JSON.parse(actionTaken);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    return null;
  }

  return null;
};

// ── Inline badge ───────────────────────────────────────────────
const InlineBadge = ({ type, mapColors }) => {
  const key = type?.toUpperCase().replace(/_/g, " ");
  const cls =
    mapColors[key] ||
    mapColors[type?.toUpperCase()] ||
    "bg-gray-500/15 text-gray-400 border border-gray-500/30";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider ${cls}`}
    >
      {type?.replace(/_/g, " ")}
    </span>
  );
};

// ── Equipment row ──────────────────────────────────────────────
let _idCounter = 1;

const EquipmentRow = ({ entry, onChange, warehouses, canEdit }) => {
  const { data: inventoryData, isLoading: isLoadingInventory } = useGetInventory(
    {
      page: 1,
      pageSize: 1000,
      warehouse_id: entry.warehouse || undefined,
    },
    {
      enabled: !!entry.warehouse,
      staleTime: 30000,
    }
  );

  const inventoryItems = inventoryData?.data?.items || [];

  const equipmentOptions = inventoryItems
    .filter((item) => item.quantity_available > 0)
    .map((item) => ({
      value: item.equipment_custom_id,
      label: `${item.equipment_custom_id} - ${item.item_name}`,
    }));

  const selectedEquipment = inventoryItems.find(
    (item) => item.equipment_custom_id === entry.equipment
  );

  const warehouseLabel =
    entry.warehouseName ||
    warehouses.find((warehouse) => warehouse.value === entry.warehouse)?.label ||
    entry.warehouse ||
    "N/A";

  const equipmentLabel =
    (entry.equipmentCode && entry.equipmentName
      ? `${entry.equipmentCode} - ${entry.equipmentName}`
      : entry.equipmentName) ||
    (selectedEquipment
      ? `${selectedEquipment.equipment_custom_id} - ${selectedEquipment.item_name}`
      : null) ||
    entry.equipment ||
    "N/A";

  return (
    <S.EquipmentCard>
    <div className="text-[11px] text-gray-600 font-semibold">#</div>

    <div>
      <S.EquipmentFieldLabel>WAREHOUSE</S.EquipmentFieldLabel>
      {canEdit ? (
        <FilterSelect
          value={entry.warehouse}
          onValueChange={(val) => onChange(entry.id, "warehouse", val)}
          placeholder="Select warehouse..."
          options={warehouses}
          disabled={!canEdit}
        />
      ) : (
        <S.InfoDescription className="mt-1">{warehouseLabel}</S.InfoDescription>
      )}
    </div>

    <div>
      <S.EquipmentFieldLabel>EQUIPMENT</S.EquipmentFieldLabel>
      {canEdit ? (
        <FilterSelect
          value={entry.equipment}
          onValueChange={(val) => onChange(entry.id, "equipment", val)}
          placeholder={
            !entry.warehouse
              ? "Select warehouse first"
              : isLoadingInventory
              ? "Loading equipment..."
              : equipmentOptions.length === 0
              ? "No equipment available"
              : "Select equipment"
          }
          options={equipmentOptions}
          disabled={!entry.warehouse || !canEdit}
        />
      ) : (
        <S.InfoDescription className="mt-1">{equipmentLabel}</S.InfoDescription>
      )}
    </div>

    <S.QuantityRow>
      <S.StockInfo>
        {canEdit
          ? selectedEquipment
            ? `Available: ${selectedEquipment.quantity_available}`
            : "Select an item to see availability"
          : "Recorded quantity"}
      </S.StockInfo>
      {canEdit ? (
        <>
          <Button
            variant="outline"
            size="icon-xs"
            onClick={() => onChange(entry.id, "qty", Math.max(1, entry.qty - 1))}
            disabled={!canEdit}
          >
            <Minus size={13} />
          </Button>
          <S.QuantityDisplay>{entry.qty}</S.QuantityDisplay>
          <Button
            variant="outline"
            size="icon-xs"
            onClick={() => onChange(entry.id, "qty", entry.qty + 1)}
            disabled={!canEdit}
          >
            <Plus size={13} />
          </Button>
        </>
      ) : (
        <S.QuantityDisplay>{entry.qty}</S.QuantityDisplay>
      )}
    </S.QuantityRow>
  </S.EquipmentCard>
  );
};

// ── TaskDetailsModal ───────────────────────────────────────────
const TaskDetailsModal = ({
  task,
  isOpen,
  onClose,
  onAcknowledgeTask,
  onSubmitForVerification,
  isLoading = false,
}) => {
  const [rootCause, setRootCause] = useState("");
  const [customCause, setCustomCause] = useState("");
  const [equipmentEntries, setEquipmentEntries] = useState([
    { id: _idCounter++, warehouse: "", equipment: "", qty: 1 },
  ]);
  const [repairNotes, setRepairNotes] = useState("");

  const { data: warehousesData, isLoading: isLoadingWarehouses } = useGetWarehouses({
    page: 1,
    pageSize: 100,
  });

  const warehouses = (warehousesData?.data?.items || []).map((warehouse) => ({
    value: warehouse.warehouseId,
    label: `${warehouse.warehouseId} - ${warehouse.name}`,
  }));

  useEffect(() => {
    if (!isOpen) return;

    const submission = parseActionTakenPayload(task?.actionTaken);
    const status = task?.status?.toUpperCase();
    const canHydrateFromSubmission = Boolean(submission) && status !== "ACKNOWLEDGED";

    if (canHydrateFromSubmission) {
      setRootCause(submission.rootCause || "");
      setCustomCause(submission.rootCause || "");
      setRepairNotes(submission.repairNotes || "");

      const parsedEquipment = Array.isArray(submission.equipment)
        ? submission.equipment
            .map((item) => ({
              id: _idCounter++,
              warehouse: item?.warehouse || "",
              equipment: item?.equipment || "",
              warehouseName: item?.warehouseName || "",
              equipmentName: item?.equipmentName || "",
              equipmentCode: item?.equipmentCode || "",
              qty: Math.max(1, Number(item?.qty) || 1),
            }))
            .filter((item) => item.warehouse || item.equipment || item.equipmentName)
        : [];

      setEquipmentEntries(
        parsedEquipment.length > 0
          ? parsedEquipment
          : [{ id: _idCounter++, warehouse: "", equipment: "", qty: 1 }]
      );
      return;
    }

    setRootCause("");
    setCustomCause("");
    setRepairNotes("");
    setEquipmentEntries([{ id: _idCounter++, warehouse: "", equipment: "", qty: 1 }]);
  }, [isOpen, task?.id]);

  const handleEquipmentChange = (id, field, value) => {
    setEquipmentEntries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, [field]: value } : e))
    );
  };

  const handleAddEquipment = () => {
    setEquipmentEntries((prev) => [
      ...prev,
      { id: _idCounter++, warehouse: "", equipment: "", qty: 1 },
    ]);
  };

  const handleSubmitForVerification = () => {
    const payload = {
      taskId: task?.id,
      rootCause: rootCause === "other" ? customCause : rootCause,
      equipment: equipmentEntries,
      repairNotes,
    };
    onSubmitForVerification?.(payload);
  };

  const severity = task?.severity?.toUpperCase() || "WARNING";
  const status = task?.status?.toUpperCase() || "OPEN";
  const canAcknowledge = status === "OPEN";
  const canSubmit = status === "ACKNOWLEDGED";
  const canEditRepairForm = canSubmit;

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onClose}
      size="md"
      closeOnOverlayClick={!isLoading}
    >
      {/* ── HEADER ── */}
      <BaseModal.Header>
        <div className="flex items-start gap-3 mb-3">
          <div className="flex-1">
            <BaseModal.Title>{task?.title || "Task Details"}</BaseModal.Title>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <InlineBadge type={severity} mapColors={SEVERITY_TAILWIND} />
          <InlineBadge type={status} mapColors={STATUS_TAILWIND} />
        </div>
      </BaseModal.Header>

      {/* ── BODY ── */}
      <BaseModal.Body maxHeight="65vh" className="space-y-5">

        {/* Equipment Affected + Description */}
        <S.InfoCard>
          <S.InfoLabel>Equipment Affected</S.InfoLabel>
          <S.InfoValue>{task?.equipment || "—"}</S.InfoValue>
          {task?.description && (
            <>
              <S.InfoLabel className="mt-2.5">Description</S.InfoLabel>
              <S.InfoDescription>{task.description}</S.InfoDescription>
            </>
          )}
        </S.InfoCard>

        {/* Root Cause Analysis */}
        <div>
          <S.SectionHeader>
            <AlertTriangle size={15} />
            Root Cause Analysis
          </S.SectionHeader>

          <FilterSelect
            value={rootCause}
            onValueChange={setRootCause}
            placeholder="Select predefined cause..."
            options={ROOT_CAUSE_OPTIONS}
            disabled={!canEditRepairForm}
          />

          {rootCause === "other" && (
            <S.TextInput
              type="text"
              placeholder="Enter custom root cause..."
              value={customCause}
              onChange={(e) => setCustomCause(e.target.value)}
              disabled={!canEditRepairForm}
            />
          )}
        </div>

        {/* Equipment & Parts Used */}
        <div>
          <S.SectionHeader>
            <Wrench size={15} />
            Equipment &amp; Parts Used
          </S.SectionHeader>

          {equipmentEntries.map((entry) => (
            <EquipmentRow
              key={entry.id}
              entry={entry}
              onChange={handleEquipmentChange}
              onRemove={() =>
                setEquipmentEntries((prev) => prev.filter((e) => e.id !== entry.id))
              }
              warehouses={warehouses}
              canEdit={canEditRepairForm && !isLoadingWarehouses}
            />
          ))}

          {canEditRepairForm && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleAddEquipment}
              className="w-full mt-2"
            >
              <Plus size={15} />
              Add Equipment
            </Button>
          )}
        </div>

        {/* Repair Notes */}
        <div>
          <S.SectionHeader>
            <FileText size={15} />
            Repair Notes
          </S.SectionHeader>
          <S.Textarea
            placeholder="Describe the repair work performed..."
            value={repairNotes}
            onChange={(e) => setRepairNotes(e.target.value)}
            disabled={!canEditRepairForm}
          />
        </div>
      </BaseModal.Body>

      {/* ── FOOTER ── */}
      <BaseModal.Footer>
        <Button
          variant="ghost"
          onClick={onClose}
          disabled={isLoading}
          className="text-gray-400 hover:text-white hover:bg-gray-800"
        >
          Cancel
        </Button>
        <Button
          onClick={() => {
            if (canAcknowledge) {
              onAcknowledgeTask?.(task);
              return;
            }
            if (canSubmit) {
              handleSubmitForVerification();
            }
          }}
          disabled={isLoading || (!canAcknowledge && !canSubmit)}
          className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold min-w-[130px]"
        >
          <PlayCircle size={16} />
          {canAcknowledge ? "Acknowledge" : canSubmit ? "Submit for Verification" : "View Only"}
        </Button>
      </BaseModal.Footer>
    </BaseModal>
  );
};

export default TaskDetailsModal;
