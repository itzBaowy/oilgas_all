import React, { useState, useMemo } from "react";
import { ArrowRightLeft, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/common/PageHeader";
import InventoryNavbar from "./InventoryNavbar";
import { FilterSelect } from "@/components/common/FilterSelect";
import TransactionSummary from "@/components/common/TransactionSummary";
import * as S from "./styles/WarehouseDispatch.styled";
import { useGetWarehouses } from "@/hooks/AdminHooks/useWarehouse";
import { useTransferOil } from "@/hooks/SupervisorHooks/useOilTransaction";

const OIL_TYPES = [
  "Crude Oil - Brent",
  "Crude Oil - WTI",
  "Diesel Fuel",
  "Heavy Fuel Oil",
  "Light Crude",
];

const OilTransfer = () => {
  const { data: warehousesRes, isLoading: warehousesLoading } = useGetWarehouses({ limit: 100 });
  const transferMutation = useTransferOil();

  const warehouses = useMemo(() => {
    const items = warehousesRes?.data?.items || warehousesRes?.data || [];
    return Array.isArray(items) ? items.filter((w) => w.status !== "MAINTENANCE") : [];
  }, [warehousesRes]);

  const [formData, setFormData] = useState({
    fromWarehouseId: "",
    toWarehouseId: "",
    quantity: 0,
    oilType: "",
    transportMethod: "",
    note: "",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    setFormData((prev) => {
      const newData = { ...prev, [field]: value };
      if (field === "fromWarehouseId" && value === prev.toWarehouseId) {
        newData.toWarehouseId = "";
      }
      return newData;
    });
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const sourceWarehouse = warehouses.find((w) => w.warehouseId === formData.fromWarehouseId);
  const destWarehouse = warehouses.find((w) => w.warehouseId === formData.toWarehouseId);
  const sourceOil = sourceWarehouse?.currentOilVolume || 0;
  const destSpace = destWarehouse
    ? (destWarehouse.oilCapacity || 50000) - (destWarehouse.currentOilVolume || 0)
    : 0;
  const maxTransfer = Math.min(sourceOil, destSpace);

  const availableDestinations = warehouses.filter(
    (w) => w.warehouseId !== formData.fromWarehouseId
  );

  const validateForm = () => {
    const newErrors = {};
    if (!formData.fromWarehouseId) newErrors.fromWarehouseId = "Source warehouse is required";
    if (!formData.toWarehouseId) newErrors.toWarehouseId = "Destination warehouse is required";
    if (formData.fromWarehouseId === formData.toWarehouseId) {
      newErrors.toWarehouseId = "Destination must be different from source";
    }
    if (!formData.quantity || formData.quantity <= 0) {
      newErrors.quantity = "Quantity must be greater than 0";
    }
    if (formData.quantity > sourceOil) {
      newErrors.quantity = `Source only has ${sourceOil.toLocaleString()} liters`;
    }
    if (formData.quantity > destSpace) {
      newErrors.quantity = `Destination only has ${destSpace.toLocaleString()} liters of space`;
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    transferMutation.mutate(
      {
        fromWarehouseId: formData.fromWarehouseId,
        toWarehouseId: formData.toWarehouseId,
        quantity: formData.quantity,
        oilType: formData.oilType || undefined,
        transportMethod: formData.transportMethod || undefined,
        note: formData.note || undefined,
      },
      { onSuccess: () => handleReset() }
    );
  };

  const handleReset = () => {
    setFormData({
      fromWarehouseId: "",
      toWarehouseId: "",
      quantity: 0,
      oilType: "",
      transportMethod: "",
      note: "",
    });
    setErrors({});
  };

  const isSubmitting = transferMutation.isPending;

  return (
    <S.PageContainer>
      <PageHeader
        title="Transfer"
        highlight="Oil"
        subtitle="Transfer oil between warehouses"
        actions={<InventoryNavbar />}
      />

      <S.FormCard>
        <S.Form onSubmit={handleSubmit}>
          <S.SectionTitle>Source & Destination</S.SectionTitle>

          <S.FormGrid>
            <S.FormGroup>
              <S.Label>
                Source Warehouse <S.Required>*</S.Required>
              </S.Label>
              <FilterSelect
                value={formData.fromWarehouseId}
                onValueChange={(value) => handleChange("fromWarehouseId", value)}
                placeholder={warehousesLoading ? "Loading..." : "Select source warehouse"}
                options={warehouses.map((wh) => ({
                  value: wh.warehouseId,
                  label: `${wh.warehouseId} - ${wh.name}`,
                }))}
                disabled={isSubmitting || warehousesLoading}
              />
              {errors.fromWarehouseId && <S.ErrorText>{errors.fromWarehouseId}</S.ErrorText>}
              {sourceWarehouse && (
                <S.InfoText>
                  Oil: {sourceOil.toLocaleString()} / {(sourceWarehouse.oilCapacity || 50000).toLocaleString()} L
                </S.InfoText>
              )}
            </S.FormGroup>

            <S.FormGroup>
              <S.Label>
                Destination Warehouse <S.Required>*</S.Required>
              </S.Label>
              <FilterSelect
                value={formData.toWarehouseId}
                onValueChange={(value) => handleChange("toWarehouseId", value)}
                placeholder={!formData.fromWarehouseId ? "Select source first" : "Select destination warehouse"}
                options={availableDestinations.map((wh) => ({
                  value: wh.warehouseId,
                  label: `${wh.warehouseId} - ${wh.name}`,
                }))}
                disabled={isSubmitting || !formData.fromWarehouseId}
              />
              {errors.toWarehouseId && <S.ErrorText>{errors.toWarehouseId}</S.ErrorText>}
              {destWarehouse && (
                <S.InfoText>
                  Oil: {(destWarehouse.currentOilVolume || 0).toLocaleString()} / {(destWarehouse.oilCapacity || 50000).toLocaleString()} L
                  | Space: {destSpace.toLocaleString()} L
                </S.InfoText>
              )}
            </S.FormGroup>
          </S.FormGrid>

          <S.SectionTitle>Transfer Details</S.SectionTitle>

          <S.FormGrid>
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
                disabled={isSubmitting || !formData.fromWarehouseId}
                min="1"
                max={maxTransfer}
              />
              {errors.quantity && <S.ErrorText>{errors.quantity}</S.ErrorText>}
              {sourceWarehouse && destWarehouse && (
                <S.InfoText>Max transferable: {maxTransfer.toLocaleString()} liters</S.InfoText>
              )}
            </S.FormGroup>

            <S.FormGroup>
              <S.Label>Oil Type</S.Label>
              <FilterSelect
                value={formData.oilType}
                onValueChange={(value) => handleChange("oilType", value)}
                placeholder="Select oil type (optional)"
                options={OIL_TYPES.map((type) => ({
                  value: type,
                  label: type,
                }))}
                disabled={isSubmitting}
                showAllOption={false}
              />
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
              <S.Input
                type="text"
                placeholder="Enter any additional notes (e.g., Stock rebalancing, Emergency transfer)"
                value={formData.note}
                onChange={(e) => handleChange("note", e.target.value)}
                disabled={isSubmitting}
              />
            </S.FormGroup>
          </S.FormGrid>

          {/* Summary Box */}
          {formData.fromWarehouseId && formData.toWarehouseId && formData.quantity > 0 && (
            <TransactionSummary
              title="Transfer Summary"
              icon={<AlertTriangle className="h-5 w-5 text-amber-500" />}
              tone="warning"
              items={[
                {
                  label: "From",
                  value: sourceWarehouse?.name || formData.fromWarehouseId,
                },
                {
                  label: "To",
                  value: destWarehouse?.name || formData.toWarehouseId,
                },
                {
                  label: "Quantity",
                  value: `${formData.quantity.toLocaleString()} liters`,
                  valueClassName: "font-bold text-amber-400",
                },
                {
                  label: "Source Oil",
                  value: `${sourceOil.toLocaleString()} liters`,
                  valueClassName: "text-green-400",
                },
                {
                  label: "Source After",
                  value: `${(sourceOil - formData.quantity).toLocaleString()} liters`,
                  valueClassName:
                    sourceOil - formData.quantity < 1000
                      ? "font-bold text-red-400"
                      : "text-cyan-400",
                },
                {
                  label: "Dest After",
                  value: `${((destWarehouse?.currentOilVolume || 0) + formData.quantity).toLocaleString()} liters`,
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
              disabled={isSubmitting || !formData.fromWarehouseId || !formData.toWarehouseId || !formData.quantity}
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Processing...
                </>
              ) : (
                <>
                  <ArrowRightLeft className="w-4 h-4" />
                  CONFIRM TRANSFER
                </>
              )}
            </Button>
          </S.FormActions>
        </S.Form>
      </S.FormCard>
    </S.PageContainer>
  );
};

export default OilTransfer;
