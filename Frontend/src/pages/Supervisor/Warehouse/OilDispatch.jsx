import React, { useState, useMemo } from "react";
import { Truck, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/common/PageHeader";
import InventoryNavbar from "./InventoryNavbar";
import TransactionSummary from "@/components/common/TransactionSummary";
import * as S from "./styles/WarehouseDispatch.styled";
import { useGetInstruments } from "@/hooks/InstrumentHooks/useInstrument";
import { useGetWarehouses } from "@/hooks/AdminHooks/useWarehouse";
import { useDispatchOil } from "@/hooks/SupervisorHooks/useOilTransaction";

const OilDispatch = () => {
  // Fetch real data
  const { data: instrumentsRes, isLoading: instrumentsLoading } = useGetInstruments({ limit: 100 });
  const { data: warehousesRes, isLoading: warehousesLoading } = useGetWarehouses({ limit: 100 });
  const dispatchMutation = useDispatchOil();

  const instruments = useMemo(() => {
    const items = instrumentsRes?.data?.data?.items || [];
    return items.filter((i) => i.status === "Active" && (i.currentOilVolume || 0) > 0);
  }, [instrumentsRes]);

  const warehouses = useMemo(() => {
    const items = warehousesRes?.data?.items || warehousesRes?.data || [];
    return Array.isArray(items) ? items.filter((w) => w.status !== "MAINTENANCE") : [];
  }, [warehousesRes]);

  const [formData, setFormData] = useState({
    instrumentId: "",
    warehouseId: "",
    quantity: 0,
    transportMethod: "",
    note: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const selectedInstrument = instruments.find(
    (i) => i.instrumentId === formData.instrumentId
  );
  const selectedWarehouse = warehouses.find(
    (w) => w.warehouseId === formData.warehouseId
  );
  const availableOil = selectedInstrument?.currentOilVolume || 0;
  const warehouseSpace = selectedWarehouse
    ? (selectedWarehouse.oilCapacity || 50000) - (selectedWarehouse.currentOilVolume || 0)
    : 0;
  const maxDispatch = Math.min(availableOil, warehouseSpace);

  const validateForm = () => {
    const newErrors = {};
    if (!formData.instrumentId) newErrors.instrumentId = "Source instrument is required";
    if (!formData.warehouseId) newErrors.warehouseId = "Destination warehouse is required";
    if (!formData.quantity || formData.quantity <= 0) {
      newErrors.quantity = "Quantity must be greater than 0";
    }
    if (formData.quantity > availableOil) {
      newErrors.quantity = `Instrument only has ${availableOil.toLocaleString()} liters available`;
    }
    if (formData.quantity > warehouseSpace) {
      newErrors.quantity = `Warehouse only has ${warehouseSpace.toLocaleString()} liters of space`;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    dispatchMutation.mutate(
      {
        instrumentId: formData.instrumentId,
        warehouseId: formData.warehouseId,
        quantity: formData.quantity,
        transportMethod: formData.transportMethod || undefined,
        note: formData.note || undefined,
      },
      { onSuccess: () => handleReset() }
    );
  };

  const handleReset = () => {
    setFormData({
      instrumentId: "",
      warehouseId: "",
      quantity: 0,
      transportMethod: "",
      note: "",
    });
    setErrors({});
  };

  const isSubmitting = dispatchMutation.isPending;
  const isDataLoading = instrumentsLoading || warehousesLoading;

  return (
    <S.PageContainer>
      <PageHeader
        title="Dispatch"
        highlight="Oil"
        subtitle="Send oil from instrument tank to warehouse"
        actions={<InventoryNavbar />}
      />

      <S.FormCard>
        <S.Form onSubmit={handleSubmit}>
          <S.SectionTitle>Source Instrument</S.SectionTitle>

          <S.FormGroup>
            <S.Label>
              Instrument <S.Required>*</S.Required>
            </S.Label>
            <S.Select
              value={formData.instrumentId}
              onChange={(e) => handleChange("instrumentId", e.target.value)}
              $hasError={!!errors.instrumentId}
              disabled={isSubmitting || isDataLoading}
            >
              <option value="">
                {isDataLoading ? "Loading..." : instruments.length === 0 ? "No instruments with oil" : "Select instrument"}
              </option>
              {instruments.map((ins) => (
                <option key={ins.instrumentId} value={ins.instrumentId}>
                  {ins.instrumentId} - {ins.name} ({(ins.currentOilVolume || 0).toLocaleString()}L)
                </option>
              ))}
            </S.Select>
            {errors.instrumentId && <S.ErrorText>{errors.instrumentId}</S.ErrorText>}
            {selectedInstrument && (
              <S.InfoText>
                Oil: {(selectedInstrument.currentOilVolume || 0).toLocaleString()} / {(selectedInstrument.tankCapacity || 0).toLocaleString()} L
                {selectedInstrument.oilType && ` | Type: ${selectedInstrument.oilType}`}
              </S.InfoText>
            )}
          </S.FormGroup>

          <S.SectionTitle>Destination & Details</S.SectionTitle>

          <S.FormGrid>
            <S.FormGroup>
              <S.Label>
                Destination Warehouse <S.Required>*</S.Required>
              </S.Label>
              <S.Select
                value={formData.warehouseId}
                onChange={(e) => handleChange("warehouseId", e.target.value)}
                $hasError={!!errors.warehouseId}
                disabled={isSubmitting || isDataLoading}
              >
                <option value="">
                  {isDataLoading ? "Loading..." : "Select warehouse"}
                </option>
                {warehouses.map((wh) => (
                  <option key={wh.warehouseId} value={wh.warehouseId}>
                    {wh.warehouseId} - {wh.name}
                  </option>
                ))}
              </S.Select>
              {errors.warehouseId && <S.ErrorText>{errors.warehouseId}</S.ErrorText>}
              {selectedWarehouse && (
                <S.InfoText>
                  Oil: {(selectedWarehouse.currentOilVolume || 0).toLocaleString()} / {(selectedWarehouse.oilCapacity || 50000).toLocaleString()} L
                  | Space: {warehouseSpace.toLocaleString()} L
                </S.InfoText>
              )}
            </S.FormGroup>

            <S.FormGroup>
              <S.Label>
                Quantity (Liters) <S.Required>*</S.Required>
              </S.Label>
              <S.Input
                type="number"
                placeholder="Enter quantity in liters"
                value={formData.quantity || ""}
                onChange={(e) => handleChange("quantity", parseInt(e.target.value) || 0)}
                $hasError={!!errors.quantity}
                disabled={isSubmitting || !formData.instrumentId}
                min="1"
                max={maxDispatch}
              />
              {errors.quantity && <S.ErrorText>{errors.quantity}</S.ErrorText>}
              {selectedInstrument && (
                <S.InfoText>Max dispatchable: {maxDispatch.toLocaleString()} liters</S.InfoText>
              )}
            </S.FormGroup>

            <S.FormGroup>
              <S.Label>Transport Method</S.Label>
              <S.Select
                value={formData.transportMethod}
                onChange={(e) => handleChange("transportMethod", e.target.value)}
                disabled={isSubmitting}
              >
                <option value="">Select method (optional)</option>
                <option value="Pipeline">Pipeline</option>
                <option value="Tanker Truck">Tanker Truck</option>
                <option value="Barge">Barge</option>
              </S.Select>
            </S.FormGroup>

            <S.FormGroup style={{ gridColumn: "1 / -1" }}>
              <S.Label>Notes (Optional)</S.Label>
              <S.Input
                type="text"
                placeholder="Enter any additional notes"
                value={formData.note}
                onChange={(e) => handleChange("note", e.target.value)}
                disabled={isSubmitting}
              />
            </S.FormGroup>
          </S.FormGrid>

          {/* Summary Box */}
          {formData.instrumentId && formData.warehouseId && formData.quantity > 0 && (
            <TransactionSummary
              title="Dispatch Summary"
              icon={<AlertTriangle className="h-5 w-5 text-amber-500" />}
              tone="warning"
              items={[
                {
                  label: "From Instrument",
                  value: selectedInstrument?.name || formData.instrumentId,
                },
                {
                  label: "To Warehouse",
                  value: selectedWarehouse?.name || formData.warehouseId,
                },
                {
                  label: "Quantity",
                  value: `${formData.quantity.toLocaleString()} liters`,
                  valueClassName: "font-bold text-amber-400",
                },
                {
                  label: "Available in Tank",
                  value: `${availableOil.toLocaleString()} liters`,
                  valueClassName: "text-green-400",
                },
                {
                  label: "Tank After Dispatch",
                  value: `${(availableOil - formData.quantity).toLocaleString()} liters`,
                  valueClassName:
                    availableOil - formData.quantity < 1000
                      ? "font-bold text-red-400"
                      : "text-cyan-400",
                },
                {
                  label: "Warehouse After",
                  value: `${((selectedWarehouse?.currentOilVolume || 0) + formData.quantity).toLocaleString()} liters`,
                  valueClassName: "text-cyan-400",
                },
              ]}
            />
          )}

          <S.FormActions>
            <Button
              type="button"
              variant="secondary"
              onClick={handleReset}
              disabled={isSubmitting}
            >
              RESET
            </Button>
            <Button
              type="submit"
              variant="warning"
              disabled={isSubmitting || !formData.instrumentId || !formData.warehouseId || !formData.quantity}
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Processing...
                </>
              ) : (
                <>
                  <Truck className="w-4 h-4" />
                  CONFIRM DISPATCH
                </>
              )}
            </Button>
          </S.FormActions>
        </S.Form>
      </S.FormCard>
    </S.PageContainer>
  );
};

export default OilDispatch;
