import React, { useEffect } from "react";
import { useFormik } from "formik";
import { FormModal } from "@/components/ui/Modal";
import { useGetWarehouseDetail, useCreateWarehouse, useUpdateWarehouse } from "@/hooks/AdminHooks/useWarehouse";
import { warehouseSchema } from "@/validation/WarehouseValidation";
import CreatableSelect from "@/components/common/CreatableSelect";
import { FormGroup } from "../styles/Warehouse.styled";
import OffshoreTacticalMap from "@/components/map/OffshoreTacticalMap";
import { FilterSelect } from "@/components/common/FilterSelect";

const INITIAL_FORM_STATE = {
  name: "",
  location: "",
  capacity: "",
  oilCapacity: "",
  description: "",
  status: "ACTIVE",
  coordinate: null,
};

const WarehouseFormModal = ({ isOpen, onClose, warehouseId, mode = "create" }) => {
  const { data: detailData, isLoading: isLoadingDetail } = useGetWarehouseDetail(warehouseId);
  const createMutation = useCreateWarehouse();
  const updateMutation = useUpdateWarehouse();

  const isLoading = mode === "edit" ? isLoadingDetail || updateMutation.isPending : createMutation.isPending;

  const formik = useFormik({
    initialValues: INITIAL_FORM_STATE,
    validationSchema: warehouseSchema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: async (values) => {
      try {
        const { oilCapacity: _, ..._restValues } = values;

        const payload = {
          ...values,
          capacity: Number(values.capacity),
          oilCapacity: Number(values.oilCapacity),
        };

        if (mode === "create") {
          await createMutation.mutateAsync(payload);
        } else {
          await updateMutation.mutateAsync({ id: warehouseId, payload });
        }
        onClose();
        formik.resetForm();
      } catch (error) {
        console.error("Form submission error:", error);
      }
    },
  });

  useEffect(() => {
    if (isOpen && mode === "edit" && detailData?.data) {
      const data = detailData.data;
      formik.setValues({
        name: data?.name,
        location: data?.location,
        capacity: data?.capacity?.toString(),
        oilCapacity: data?.oilCapacity?.toString() || "50000",
        description: data?.description,
        status: data?.status,
        coordinate: data?.coordinate || null,
      });
    } else if (isOpen && mode === "create") {
      formik.resetForm();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, mode, detailData]);

  useEffect(() => {
    if (!isOpen) {
      const timer = setTimeout(() => {
        formik.resetForm();
      }, 200);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleMapSelect = (coord) => {
    formik.setFieldValue("coordinate", coord);
  };

  const isValid = formik.isValid && formik.dirty;

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={formik.handleSubmit}
      title={mode === "create" ? "Create New Warehouse" : "Update Warehouse"}
      description={mode === "create" ? "Fill in the warehouse details below" : "Update the warehouse information"}
      mode={mode === "create" ? "create" : "edit"}
      isLoading={isLoading}
      isValid={isValid}
      size="xl"
    >
      <div className="space-y-4">
        <FormGroup>
          <label>Warehouse Name *</label>
          <input
            type="text"
            name="name"
            value={formik?.values?.name}
            onChange={formik?.handleChange}
            onBlur={formik?.handleBlur}
            placeholder="Enter warehouse name"
            disabled={isLoading}
            className={formik?.touched?.name && formik?.errors?.name ? "border-red-500" : ""}
          />
          {formik?.touched?.name && formik?.errors?.name && (
            <span className="text-red-500 text-sm mt-1">{formik?.errors?.name}</span>
          )}
        </FormGroup>

        <FormGroup>
          <label>Location *</label>
          <CreatableSelect
            value={formik?.values?.location}
            onChange={(val) => formik.setFieldValue("location", val)}
            options={[]}
            placeholder="Address, City..."
            disabled={isLoading}
            error={!!(formik?.touched?.location && formik?.errors?.location)}
          />
          {formik?.touched?.location && formik?.errors?.location && (
            <span className="text-red-500 text-sm mt-1">{formik?.errors?.location}</span>
          )}
        </FormGroup>

        <div>
          <label className="text-[13px] font-medium text-foreground uppercase tracking-wide mb-3 block">
            Capacity *
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormGroup>
              <label className="text-xs text-muted-foreground mb-1 block">Equipment Capacity (Units)</label>
              <input
                type="number"
                name="capacity"
                value={formik?.values?.capacity}
                onChange={formik?.handleChange}
                onBlur={formik?.handleBlur}
                min="1"
                placeholder="e.g. 3000"
                disabled={isLoading}
                className={formik.touched.capacity && formik.errors.capacity ? "border-red-500" : ""}
              />
              {formik.touched.capacity && formik.errors.capacity && (
                <span className="text-red-500 text-sm mt-1">{formik.errors.capacity}</span>
              )}
            </FormGroup>

            <FormGroup>
              <label className="text-xs text-muted-foreground mb-1 block">Oil Capacity (Liters)</label>
              <input
                type="number"
                name="oilCapacity"
                value={formik?.values?.oilCapacity}
                onChange={formik?.handleChange}
                onBlur={formik?.handleBlur}
                min="1"
                placeholder="e.g. 5000"
                disabled={isLoading}
                className={formik.touched.oilCapacity && formik.errors.oilCapacity ? "border-red-500" : ""}
              />
              {formik.touched.oilCapacity && formik.errors.oilCapacity && (
                <span className="text-red-500 text-sm mt-1">{formik.errors.oilCapacity}</span>
              )}
            </FormGroup>
          </div>
        </div>

        <FormGroup>
          <label>Status</label>
          <FilterSelect
            value={formik?.values?.status}
            onValueChange={(value) => formik.setFieldValue("status", value)}
            placeholder="Select status"
            options={[
              { value: "ACTIVE", label: "ACTIVE" },
              { value: "MAINTENANCE", label: "MAINTENANCE" },
            ]}
            disabled={isLoading}
            showAllOption={false}
          />
          {formik?.touched?.status && formik?.errors?.status && (
            <span className="text-red-500 text-sm mt-1">{formik?.errors?.status}</span>
          )}
        </FormGroup>

        <FormGroup>
          <label>Description</label>
          <textarea
            name="description"
            value={formik?.values?.description}
            onChange={formik?.handleChange}
            onBlur={formik.handleBlur}
            placeholder="Optional description..."
            rows={4}
            disabled={isLoading}
            className={formik?.touched?.description && formik?.errors?.description ? "border-red-500" : ""}
          />
          {formik?.touched?.description && formik?.errors?.description && (
            <span className="text-red-500 text-sm mt-1">{formik?.errors?.description}</span>
          )}
        </FormGroup>

        <FormGroup>
          <label>Pin Location on Map</label>
          <p className="text-xs text-gray-500 mb-2">
            {formik.values.coordinate
              ? `Lat: ${formik.values.coordinate.lat.toFixed(5)}, Lng: ${formik.values.coordinate.lng.toFixed(5)}`
              : "Click the map to set coordinates"}
          </p>
          <div className="rounded-md overflow-hidden border border-gray-700" style={{ height: 200 }}>
            <OffshoreTacticalMap
              onLocationSelect={handleMapSelect}
              center={
                formik.values.coordinate
                  ? [formik.values.coordinate.lat, formik.values.coordinate.lng]
                  : [10.35, 107.08]
              }
              zoom={formik.values.coordinate ? 8 : 6}
            />
          </div>
        </FormGroup>
      </div>
    </FormModal>
  );
};

export default WarehouseFormModal;
