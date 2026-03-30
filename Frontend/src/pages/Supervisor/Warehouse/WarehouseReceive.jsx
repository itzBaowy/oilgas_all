import React, { useState } from "react";
import { Package, ArrowLeft, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useReceiveInventory } from "@/hooks/SupervisorHooks/useWarehouseInventory";
import { useGetWarehouses } from "@/hooks/AdminHooks/useWarehouse";
import { useQuery } from "@tanstack/react-query";
import { GetEquipmentsService } from "@/services/Equipment/EquipmentService";
import { receiveInventorySchema } from "@/validation/InventoryValidation";
import { useNotification } from "@/components/common/NotificationStack";
import { WAREHOUSE_MESSAGES } from "@/messages/toastConstants";
import { FilterSelect } from "@/components/common/FilterSelect";
import Spinner from "@/components/common/Spinner";
import PageHeader from "@/components/common/PageHeader";
import InventoryNavbar from "./InventoryNavbar";
import TransactionSummary from "@/components/common/TransactionSummary";
import * as S from "./styles/WarehouseReceive.styled";

const WarehouseReceive = () => {
  const { showError } = useNotification();

  const receiveMutation = useReceiveInventory();

  const [formData, setFormData] = useState({
    warehouseId: "",
    equipmentId: "",
    quantity: 0,
    supplierName: "",
    dateReceived: new Date().toISOString().split("T")[0],
    notes: "",
  });

  const [errors, setErrors] = useState({});

  // Lấy danh sách warehouse và equipment để chọn
  const { data: warehousesData, isLoading: isLoadingWarehouses } = useGetWarehouses({
    page: 1,
    pageSize: 100,
    //filters: JSON.stringify({ status: "ACTIVE" }), 
    // cái này chưa biết là chỉ có lấy mỗi ACTIVE dc ko
  });

  const {
    data: availableEquipments = [],
    isLoading: isLoadingEquipments,
  } = useQuery({
    queryKey: ["warehouse-receive", "equipments", formData.warehouseId],
    enabled: !!formData.warehouseId,
    queryFn: async () => {
      let page = 1;
      let totalPage = 1;
      const allEquipments = [];

      while (page <= totalPage) {
        const response = await GetEquipmentsService({ page });
        const data = response?.data?.data || {};
        const items = Array.isArray(data.items) ? data.items : [];

        allEquipments.push(...items);
        totalPage = Number(data.totalPage || 1);
        page += 1;
      }

      const equipmentMap = new Map();
      allEquipments.forEach((item) => {
        if (!item?.equipmentId) return;
        equipmentMap.set(item.equipmentId, {
          equipmentId: item.equipmentId,
          name: item.name || item.equipmentId,
          type: item.type || "Unknown",
          status: item.status || "Unknown",
        });
      });

      return Array.from(equipmentMap.values());
    },
  });

  const warehouses = warehousesData?.data?.items || [];

  const handleChange = (field, value) => {
    setFormData((prev) => {
      const newData = { ...prev, [field]: value };

      if (field === "warehouseId") {
        newData.equipmentId = "";
      }

      return newData;
    });

    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validateForm = async () => {
    try {
      await receiveInventorySchema.validate(formData, { abortEarly: false });
      setErrors({});
      return true;
    } catch (err) {
      const validationErrors = {};
      err.inner.forEach((error) => {
        validationErrors[error.path] = error.message;
      });
      setErrors(validationErrors);
      showError(
        WAREHOUSE_MESSAGES.RECEIVE.VALIDATION_ERROR.title,
        WAREHOUSE_MESSAGES.RECEIVE.VALIDATION_ERROR.message
      );
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isValid = await validateForm();
    if (!isValid) return;
    receiveMutation.mutate(formData, {
      onSuccess: () => {
        handleReset();
      },
    });
  };

  const handleReset = () => {
    setFormData({
      warehouseId: "",
      equipmentId: "",
      quantity: 0,
      supplierName: "",
      dateReceived: new Date().toISOString().split("T")[0],
      notes: "",
    });
    setErrors({});
  };

  // lấy warehouse và equipment đã chọn để hiển thị thông tin bổ sung
  const selectedWarehouse = warehouses.find((w) => w.warehouseId === formData.warehouseId);
  const selectedEquipment = availableEquipments.find((e) => e.equipmentId === formData.equipmentId);

  if (isLoadingWarehouses) {
    return (
      <S.PageContainer>
        <S.LoadingContainer>
          <Spinner />
        </S.LoadingContainer>
      </S.PageContainer>
    );
  }

  return (
    <S.PageContainer>
      <PageHeader
        title="Receive"
        highlight="Inventory"
        subtitle="Record incoming inventory shipments"
        actions={<InventoryNavbar />}
      />

      <S.FormCard>
        <S.Form onSubmit={handleSubmit}>
          <S.SectionTitle>Source Warehouse</S.SectionTitle>
          <S.FormGroup>
            <S.Label>
              Warehouse <S.Required>*</S.Required>
            </S.Label>
            <FilterSelect
              value={formData.warehouseId}
              onValueChange={(value) => handleChange("warehouseId", value)}
              placeholder="Select warehouse"
              options={warehouses.map((warehouse) => ({
                value: warehouse.warehouseId,
                label: `${warehouse.warehouseId} - ${warehouse.name} (${warehouse.location})`,
              }))}
              disabled={receiveMutation.isPending}
            />
            {errors.warehouseId && <S.ErrorText>{errors.warehouseId}</S.ErrorText>}
            {selectedWarehouse && (
              <S.InfoText>
                Capacity: {selectedWarehouse.capacity?.toLocaleString()} units | Status:{" "}
                {selectedWarehouse.status}
              </S.InfoText>
            )}
          </S.FormGroup>

          <S.SectionTitle>Item Details</S.SectionTitle>

          <S.FormGrid>
            <S.FormGroup>
              <S.Label>
                Equipment ID <S.Required>*</S.Required>
              </S.Label>
              <FilterSelect
                value={formData.equipmentId}
                onValueChange={(value) => handleChange("equipmentId", value)}
                placeholder={
                  !formData.warehouseId
                    ? "Select warehouse first"
                    : isLoadingEquipments
                    ? "Loading equipment..."
                    : availableEquipments.length === 0
                    ? "No equipment available"
                    : "Select equipment"
                }
                options={availableEquipments.map((equipment) => ({
                  value: equipment.equipmentId,
                  label: `${equipment.equipmentId} - ${equipment.name}`,
                }))}
                disabled={receiveMutation.isPending || !formData.warehouseId || isLoadingEquipments}
              />
              {errors.equipmentId && <S.ErrorText>{errors.equipmentId}</S.ErrorText>}
              {selectedEquipment && (
                <S.InfoText>
                  Type: {selectedEquipment.type} | Status: {selectedEquipment.status}
                </S.InfoText>
              )}
            </S.FormGroup>

            <S.FormGroup>
              <S.Label>
                Quantity Received <S.Required>*</S.Required>
              </S.Label>
              <S.Input
                type="number"
                placeholder="Enter quantity"
                value={formData.quantity || ""}
                onChange={(e) => handleChange("quantity", parseInt(e.target.value) || 0)}
                $hasError={!!errors.quantity}
                disabled={receiveMutation.isPending}
                min="1"
              />
              {errors.quantity && <S.ErrorText>{errors.quantity}</S.ErrorText>}
            </S.FormGroup>

            <S.FormGroup>
              <S.Label>
                Supplier Name <S.Required>*</S.Required>
              </S.Label>
              <S.Input
                type="text"
                placeholder="Enter supplier name"
                value={formData.supplierName}
                onChange={(e) => handleChange("supplierName", e.target.value)}
                $hasError={!!errors.supplierName}
                disabled={receiveMutation.isPending}
              />
              {errors.supplierName && <S.ErrorText>{errors.supplierName}</S.ErrorText>}
            </S.FormGroup>

            <S.FormGroup>
              <S.Label>
                Date Received <S.Required>*</S.Required>
              </S.Label>
              <S.Input
                type="date"
                value={formData.dateReceived}
                onChange={(e) => handleChange("dateReceived", e.target.value)}
                $hasError={!!errors.dateReceived}
                disabled={receiveMutation.isPending}
                max={new Date().toISOString().split("T")[0]}
              />
              {errors.dateReceived && <S.ErrorText>{errors.dateReceived}</S.ErrorText>}
            </S.FormGroup>

            <S.FormGroup style={{ gridColumn: "1 / -1" }}>
              <S.Label>Notes (Optional)</S.Label>
              <S.TextArea
                placeholder="Enter any additional notes (e.g., Emergency restock, Quality check passed)"
                value={formData.notes}
                onChange={(e) => handleChange("notes", e.target.value)}
                $hasError={!!errors.notes}
                disabled={receiveMutation.isPending}
                rows={3}
              />
              {errors.notes && <S.ErrorText>{errors.notes}</S.ErrorText>}
            </S.FormGroup>
          </S.FormGrid>

          {/* Bản tổng hợp */}
          {formData.warehouseId && formData.equipmentId && formData.quantity > 0 && (
            <TransactionSummary
              title="Receipt Summary"
              icon={<CheckCircle className="h-5 w-5 text-emerald-500" />}
              tone="success"
              items={[
                {
                  label: "Warehouse",
                  value: selectedWarehouse?.name || formData.warehouseId,
                },
                {
                  label: "Equipment",
                  value: selectedEquipment?.name || formData.equipmentId,
                },
                {
                  label: "Quantity",
                  value: `${formData.quantity} units`,
                  valueClassName: "font-bold text-cyan-400",
                },
                {
                  label: "Supplier",
                  value: formData.supplierName,
                },
              ]}
            />
          )}

          <S.FormActions>
            <Button
              type="button"
              variant="secondary"
              onClick={handleReset}
              disabled={receiveMutation.isPending}
            >
              RESET
            </Button>
            <Button
              type="submit"
              variant="success"
              disabled={receiveMutation.isPending}
            >
              {receiveMutation.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Processing...
                </>
              ) : (
                <>
                  <Package className="w-4 h-4" />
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

export default WarehouseReceive;
