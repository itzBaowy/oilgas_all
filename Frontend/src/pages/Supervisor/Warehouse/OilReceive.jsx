import React, { useState, useMemo } from "react";
import { Droplet, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/common/PageHeader";
import InventoryNavbar from "./InventoryNavbar";
import { FilterSelect } from "@/components/common/FilterSelect";
import TransactionSummary from "@/components/common/TransactionSummary";
import * as S from "./styles/WarehouseReceive.styled";
import { useGetInstruments } from "@/hooks/InstrumentHooks/useInstrument";
import { useGetWarehouses } from "@/hooks/AdminHooks/useWarehouse";
import { useDispatchOil } from "@/hooks/SupervisorHooks/useOilTransaction";

const OilReceive = () => {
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
    warehouseId: "",
    instrumentId: "",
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

  const selectedWarehouse = warehouses.find((w) => w.warehouseId === formData.warehouseId);
  const selectedInstrument = instruments.find((i) => i.instrumentId === formData.instrumentId);
  const availableOil = selectedInstrument?.currentOilVolume || 0;
  const warehouseSpace = selectedWarehouse
    ? (selectedWarehouse.oilCapacity || 50000) - (selectedWarehouse.currentOilVolume || 0)
    : 0;

  const validateForm = () => {
    const newErrors = {};
    if (!formData.warehouseId) newErrors.warehouseId = "Warehouse is required";
    if (!formData.instrumentId) newErrors.instrumentId = "Instrument is required";
    if (!formData.quantity || formData.quantity <= 0) {
      newErrors.quantity = "Quantity must be greater than 0";
    }
    if (formData.quantity > availableOil) {
      newErrors.quantity = `Instrument only has ${availableOil.toLocaleString()} liters`;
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
      warehouseId: "",
      instrumentId: "",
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
        title="Receive"
        highlight="Oil"
        subtitle="Receive oil from instrument tank into warehouse"
        actions={<InventoryNavbar />}
      />

      <S.FormCard>
        <S.Form onSubmit={handleSubmit}>
          <S.SectionTitle>Destination Warehouse</S.SectionTitle>

          <S.FormGroup>
            <S.Label>
              Warehouse <S.Required>*</S.Required>
            </S.Label>
            <FilterSelect
              value={formData.warehouseId}
              onValueChange={(value) => handleChange("warehouseId", value)}
              placeholder={isDataLoading ? "Loading..." : "Select warehouse"}
              options={warehouses.map((wh) => ({
                value: wh.warehouseId,
                label: `${wh.warehouseId} - ${wh.name}`,
              }))}
              disabled={isSubmitting || isDataLoading}
            />
            {errors.warehouseId && <S.ErrorText>{errors.warehouseId}</S.ErrorText>}
            {selectedWarehouse && (
              <S.InfoText>
                Oil: {(selectedWarehouse.currentOilVolume || 0).toLocaleString()} / {(selectedWarehouse.oilCapacity || 50000).toLocaleString()} L
                | Available space: {warehouseSpace.toLocaleString()} L
              </S.InfoText>
            )}
          </S.FormGroup>

          <S.SectionTitle>Source Instrument</S.SectionTitle>

          <S.FormGrid>
            <S.FormGroup>
              <S.Label>
                Instrument <S.Required>*</S.Required>
              </S.Label>
              <FilterSelect
                value={formData.instrumentId}
                onValueChange={(value) => handleChange("instrumentId", value)}
                placeholder={isDataLoading ? "Loading..." : instruments.length === 0 ? "No instruments with oil" : "Select instrument"}
                options={instruments.map((ins) => ({
                  value: ins.instrumentId,
                  label: `${ins.instrumentId} - ${ins.name} (${(ins.currentOilVolume || 0).toLocaleString()}L)`,
                }))}
                disabled={isSubmitting || isDataLoading}
              />
              {errors.instrumentId && <S.ErrorText>{errors.instrumentId}</S.ErrorText>}
              {selectedInstrument && (
                <S.InfoText>
                  Oil: {availableOil.toLocaleString()} / {(selectedInstrument.tankCapacity || 0).toLocaleString()} L
                  {selectedInstrument.oilType && ` | Type: ${selectedInstrument.oilType}`}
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
                max={Math.min(availableOil, warehouseSpace)}
              />
              {errors.quantity && <S.ErrorText>{errors.quantity}</S.ErrorText>}
            </S.FormGroup>

            <S.FormGroup>
              <S.Label>Transport Method</S.Label>
              <FilterSelect
                value={formData.transportMethod}
                onValueChange={(value) => handleChange("transportMethod", value)}
                placeholder="Select method (optional)"
                options={[
                  { value: "Pipeline", label: "Pipeline" },
                  { value: "Tanker Truck", label: "Tanker Truck" },
                  { value: "Barge", label: "Barge" },
                ]}
                disabled={isSubmitting}
                showAllOption={false}
              />
            </S.FormGroup>

            <S.FormGroup style={{ gridColumn: "1 / -1" }}>
              <S.Label>Notes (Optional)</S.Label>
              {S.TextArea ? (
                <S.TextArea
                  placeholder="Enter any additional notes"
                  value={formData.note}
                  onChange={(e) => handleChange("note", e.target.value)}
                  disabled={isSubmitting}
                  rows={3}
                />
              ) : (
                <S.Input
                  type="text"
                  placeholder="Enter any additional notes"
                  value={formData.note}
                  onChange={(e) => handleChange("note", e.target.value)}
                  disabled={isSubmitting}
                />
              )}
            </S.FormGroup>
          </S.FormGrid>

          {/* Summary Box */}
          {formData.warehouseId && formData.instrumentId && formData.quantity > 0 && (
            <TransactionSummary
              title="Receipt Summary"
              icon={<CheckCircle className="h-5 w-5 text-emerald-500" />}
              tone="success"
              items={[
                {
                  label: "To Warehouse",
                  value: selectedWarehouse?.name || formData.warehouseId,
                },
                {
                  label: "From Instrument",
                  value: selectedInstrument?.name || formData.instrumentId,
                },
                {
                  label: "Quantity",
                  value: `${formData.quantity.toLocaleString()} liters`,
                  valueClassName: "font-bold text-cyan-400",
                },
                {
                  label: "Warehouse After",
                  value: `${((selectedWarehouse?.currentOilVolume || 0) + formData.quantity).toLocaleString()} liters`,
                  valueClassName: "text-green-400",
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
              variant="success"
              disabled={isSubmitting || !formData.warehouseId || !formData.instrumentId || !formData.quantity}
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Processing...
                </>
              ) : (
                <>
                  <Droplet className="w-4 h-4" />
                  CONFIRM RECEIPT
                </>
              )}
            </Button>
          </S.FormActions>
        </S.Form>
      </S.FormCard>
    </S.PageContainer>
  );
};

export default OilReceive;
