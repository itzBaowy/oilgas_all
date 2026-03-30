import React, { useState } from "react";
import { Truck, ArrowLeft, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDispatchInventory, useGetInventory } from "@/hooks/SupervisorHooks/useWarehouseInventory";
import { useGetWarehouses } from "@/hooks/AdminHooks/useWarehouse";
import { dispatchInventorySchema } from "@/validation/InventoryValidation";
import { useNotification } from "@/components/common/NotificationStack";
import { WAREHOUSE_MESSAGES } from "@/messages/toastConstants";
import { FilterSelect } from "@/components/common/FilterSelect";
import Spinner from "@/components/common/Spinner";
import PageHeader from "@/components/common/PageHeader";
import InventoryNavbar from "./InventoryNavbar";
import TransactionSummary from "@/components/common/TransactionSummary";
import * as S from "./styles/WarehouseDispatch.styled";

const WarehouseDispatch = () => {
  const { showError, showWarning } = useNotification();

  const dispatchMutation = useDispatchInventory();

  // Lấy danh sách warehouse
  const { data: warehousesData, isLoading: isLoadingWarehouses } = useGetWarehouses({
    page: 1,
    pageSize: 100,
  });

  const warehouses = warehousesData?.data?.items || [];

  // State quản lý form
  const [formData, setFormData] = useState({
    warehouseId: "",
    equipmentId: "",
    quantityToDispatch: 0,
    destination: "",
    dateDispatched: new Date().toISOString().split("T")[0],
    notes: "",
  });

  const [errors, setErrors] = useState({});

  // Lấy danh sách inventory theo warehouse đã chọn
  const { data: inventoryData, isLoading: isLoadingInventory } = useGetInventory({
    page: 1,
    pageSize: 1000,
    warehouse_id: formData.warehouseId || undefined,
  });

  // Lọc equipment từ inventory (chỉ lấy equipment có trong warehouse đã chọn)
  const availableEquipments = React.useMemo(() => {
    if (!inventoryData?.data?.items) return [];
    
    // Lọc và loại bỏ trùng lặp equipment
    const uniqueEquipments = inventoryData.data.items.reduce((acc, item) => {
      // Chỉ thêm equipment nếu có quantity > 0
      if (item.quantity_available > 0 && !acc.find(e => e.equipmentId === item.equipment_custom_id)) {
        acc.push({
          equipmentId: item.equipment_custom_id,
          name: item.item_name,
          availableQuantity: item.quantity_available,
          category: item.category,
        });
      }
      return acc;
    }, []);
    
    return uniqueEquipments;
  }, [inventoryData]);

  // Lấy thông tin equipment đã chọn từ inventory
  const selectedEquipmentInfo = React.useMemo(() => {
    if (!formData.equipmentId || !inventoryData?.data?.items) return null;
    
    return inventoryData.data.items.find(
      item => item.equipment_custom_id === formData.equipmentId
    );
  }, [formData.equipmentId, inventoryData]);

  const handleChange = (field, value) => {
    setFormData((prev) => {
      const newData = { ...prev, [field]: value };
      
      // Khi thay đổi warehouse, reset equipmentId và quantity
      if (field === "warehouseId") {
        newData.equipmentId = "";
        newData.quantityToDispatch = 0;
      }
      
      return newData;
    });
    
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validateForm = async () => {
    try {
      await dispatchInventorySchema.validate(formData, { abortEarly: false });
      setErrors({});
      return true;
    } catch (err) {
      const validationErrors = {};
      err.inner.forEach((error) => {
        validationErrors[error.path] = error.message;
      });
      setErrors(validationErrors);
      showError(
        WAREHOUSE_MESSAGES.DISPATCH.VALIDATION_ERROR.title,
        WAREHOUSE_MESSAGES.DISPATCH.VALIDATION_ERROR.message
      );
      return false;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const isValid = await validateForm();
    if (!isValid) return;

    // Kiểm tra quantity có vượt quá số lượng available không
    if (selectedEquipmentInfo && formData.quantityToDispatch > selectedEquipmentInfo.quantity_available) {
      showError(
        "Invalid Quantity",
        `Cannot dispatch ${formData.quantityToDispatch} units. Only ${selectedEquipmentInfo.quantity_available} units available in stock.`
      );
      return;
    }

    // Transform data để phù hợp với API
    const apiPayload = {
      warehouse_id: formData.warehouseId,
      equipment_id: formData.equipmentId,
      quantity: formData.quantityToDispatch,
      destination: formData.destination,
      date_dispatched: formData.dateDispatched,
      notes: formData.notes || "",
    };

    dispatchMutation.mutate(apiPayload, {
      onSuccess: (response) => {
        handleReset();
        
        // Alert for low stock after dispatch
        const remainingQuantity = response?.data?.remainingQuantity;
        if (remainingQuantity !== undefined && remainingQuantity < 50) {
          showWarning(
            "Low Stock Alert",
            `Warning: Remaining quantity is ${remainingQuantity}. Stock is running low.`
          );
        }
      },
    });
  };

  const handleReset = () => {
    setFormData({
      warehouseId: "",
      equipmentId: "",
      quantityToDispatch: 0,
      destination: "",
      dateDispatched: new Date().toISOString().split("T")[0],
      notes: "",
    });
    setErrors({});
  };

  // Lấy warehouse và equipment đã chọn để hiển thị thông tin bổ sung
  const selectedWarehouse = warehouses.find((w) => w.warehouseId === formData.warehouseId);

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
        title="Dispatch"
        highlight="Inventory"
        subtitle="Send inventory to teams or locations"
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
              disabled={dispatchMutation.isPending}
            />
            {errors.warehouseId && <S.ErrorText>{errors.warehouseId}</S.ErrorText>}
            {selectedWarehouse && (
              <S.InfoText>
                Capacity: {selectedWarehouse.capacity?.toLocaleString()} units | 
                Usage: {selectedWarehouse.usagePercentage?.toFixed(1)}% | 
                Status: {selectedWarehouse.status}
              </S.InfoText>
            )}
          </S.FormGroup>

          <S.SectionTitle>Item & Dispatch Details</S.SectionTitle>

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
                    : isLoadingInventory 
                    ? "Loading equipment..." 
                    : availableEquipments.length === 0
                    ? "No equipment available in this warehouse"
                    : "Select equipment"
                }
                options={availableEquipments.map((equipment) => ({
                  value: equipment.equipmentId,
                  label: `${equipment.equipmentId} - ${equipment.name} (${equipment.availableQuantity} units available)`,
                }))}
                disabled={dispatchMutation.isPending || !formData.warehouseId || isLoadingInventory}
              />
              {errors.equipmentId && <S.ErrorText>{errors.equipmentId}</S.ErrorText>}
              {selectedEquipmentInfo && (
                <S.InfoText>
                  Category: {selectedEquipmentInfo.category} | 
                  Available: {selectedEquipmentInfo.quantity_available} units | 
                  Status: {selectedEquipmentInfo.stock_status}
                </S.InfoText>
              )}
            </S.FormGroup>

            <S.FormGroup>
              <S.Label>
                Quantity to Dispatch <S.Required>*</S.Required>
              </S.Label>
              <S.Input
                type="number"
                placeholder="Enter quantity"
                value={formData.quantityToDispatch || ""}
                onChange={(e) => handleChange("quantityToDispatch", parseInt(e.target.value) || 0)}
                $hasError={!!errors.quantityToDispatch}
                disabled={dispatchMutation.isPending || !formData.equipmentId}
                min="1"
                max={selectedEquipmentInfo?.quantity_available || undefined}
              />
              {errors.quantityToDispatch && <S.ErrorText>{errors.quantityToDispatch}</S.ErrorText>}
              {selectedEquipmentInfo && (
                <S.InfoText>
                  Max available: {selectedEquipmentInfo.quantity_available} units
                </S.InfoText>
              )}
            </S.FormGroup>

            <S.FormGroup>
              <S.Label>
                Destination <S.Required>*</S.Required>
              </S.Label>
              <S.Input
                type="text"
                placeholder="e.g., Maintenance Team A, Field Site B"
                value={formData.destination}
                onChange={(e) => handleChange("destination", e.target.value)}
                $hasError={!!errors.destination}
                disabled={dispatchMutation.isPending}
              />
              {errors.destination && <S.ErrorText>{errors.destination}</S.ErrorText>}
            </S.FormGroup>

            <S.FormGroup>
              <S.Label>
                Date Dispatched <S.Required>*</S.Required>
              </S.Label>
              <S.Input
                type="date"
                value={formData.dateDispatched}
                onChange={(e) => handleChange("dateDispatched", e.target.value)}
                $hasError={!!errors.dateDispatched}
                disabled={dispatchMutation.isPending}
                max={new Date().toISOString().split("T")[0]}
              />
              {errors.dateDispatched && <S.ErrorText>{errors.dateDispatched}</S.ErrorText>}
            </S.FormGroup>

            <S.FormGroup style={{ gridColumn: "1 / -1" }}>
              <S.Label>Notes (Optional)</S.Label>
              <S.Input
                type="text"
                placeholder="Enter any additional notes (e.g., Emergency dispatch, Urgent delivery)"
                value={formData.notes}
                onChange={(e) => handleChange("notes", e.target.value)}
                $hasError={!!errors.notes}
                disabled={dispatchMutation.isPending}
              />
              {errors.notes && <S.ErrorText>{errors.notes}</S.ErrorText>}
            </S.FormGroup>
          </S.FormGrid>

          {/* Bản tổng hợp */}
          {formData.warehouseId && formData.equipmentId && formData.quantityToDispatch > 0 && (
            <TransactionSummary
              title="Dispatch Summary"
              icon={<AlertTriangle className="h-5 w-5 text-amber-500" />}
              tone="warning"
              items={[
                {
                  label: "From Warehouse",
                  value: selectedWarehouse?.name || formData.warehouseId,
                },
                {
                  label: "Equipment",
                  value: selectedEquipmentInfo?.item_name || formData.equipmentId,
                },
                {
                  label: "Quantity",
                  value: `${formData.quantityToDispatch} units`,
                  valueClassName: "font-bold text-amber-400",
                },
                {
                  label: "Available",
                  value: `${selectedEquipmentInfo?.quantity_available || 0} units`,
                  valueClassName: "text-green-400",
                },
                {
                  label: "After Dispatch",
                  value: `${(selectedEquipmentInfo?.quantity_available || 0) - formData.quantityToDispatch} units`,
                  valueClassName:
                    (selectedEquipmentInfo?.quantity_available || 0) -
                      formData.quantityToDispatch <
                    50
                      ? "font-bold text-red-400"
                      : "text-cyan-400",
                },
                {
                  label: "Destination",
                  value: formData.destination,
                },
                {
                  label: "Date",
                  value: new Date(formData.dateDispatched).toLocaleDateString("en-GB"),
                },
              ]}
            />
          )}

          <S.FormActions>
            <Button
              type="button"
              variant="secondary"
              onClick={handleReset}
              disabled={dispatchMutation.isPending}
            >
              RESET
            </Button>
            <Button
              type="submit"
              variant="warning"
              disabled={dispatchMutation.isPending || !formData.warehouseId || !formData.equipmentId}
            >
              {dispatchMutation.isPending ? (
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

export default WarehouseDispatch;
