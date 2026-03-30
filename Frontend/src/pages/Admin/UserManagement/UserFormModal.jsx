import { cn } from "@/lib/utils";
import React, { useEffect, useMemo } from "react";
import { useFormik } from "formik";
import { FormModal } from "@/components/ui/Modal";
import { useCreateUser, useUpdateUser } from "@/hooks/AdminHooks/useUser";
import { useGetRoles } from "@/hooks/AdminHooks/useRole";
import { getUserSchema } from "@/validation/UserValidation";
import { FilterSelect } from "@/components/common/FilterSelect";
import { FormGroup } from "./styles/UserList.styled";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

const INITIAL_FORM_STATE = {
    email: "",
    password: "",
    fullName: "",
    phoneNumber: "",
    roleName: "",
    status: "ACTIVE",
};

const UserFormModal = ({ isOpen, onClose, initialData, mode = "create" }) => {

    const [showPassword, setShowPassword] = useState(false);
    const isViewMode = mode === "view";
    const createMutation = useCreateUser();
    const updateMutation = useUpdateUser();
    const { data: rolesData, isLoading: isLoadingRoles, refetch: refetchRoles } = useGetRoles({ pageSize: 100 });
    const availableRoles = useMemo(() => {
    if (!rolesData?.data?.items) return [];
    return rolesData.data.items.map(role => role.name);
  }, [rolesData]);

    useEffect(() => {
        if (isOpen) {
            refetchRoles();
        }
    }, [isOpen, refetchRoles]);
    const isLoading = mode === "edit" ? updateMutation.isPending : createMutation.isPending;

    const formik = useFormik({
        initialValues: INITIAL_FORM_STATE,
        validationSchema: getUserSchema(mode),
        validateOnChange: true,
        validateOnBlur: true,
        enableReinitialize: true,
        onSubmit: async (values) => {
            try {
                if (mode === "create") {
                    const payload = {
                        email: values.email,
                        password: values.password,
                        fullName: values.fullName,
                        phoneNumber: values.phoneNumber,
                        roleName: values.roleName,
                    };
                    await createMutation.mutateAsync(payload);
                } else {
                    const payload = {
                        fullName: values.fullName,
                        phoneNumber: values.phoneNumber,
                        roleName: values.roleName,
                        status: values.status,
                    };
                    await updateMutation.mutateAsync({ id: initialData.id, userData: payload });
                }
                onClose();
                formik.resetForm();
            } catch (error) {
                console.error("Form submission error:", error);
            }
        },
    });

    useEffect(() => {
        if (isOpen && (mode === "edit" || mode === "view") && initialData) {
            formik.setValues({
                email: initialData?.email || "",
                password: "",
                fullName: initialData?.fullName || "",
                phoneNumber: initialData?.phoneNumber || "",
                roleName: initialData?.roleName || initialData?.role?.name || "",
                status: initialData?.status || "ACTIVE",
            });
        } else if (isOpen && mode === "create") {
            formik.resetForm();
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, mode, initialData]);

    return (
        <FormModal
            isOpen={isOpen}
            onClose={onClose}
            onSubmit={formik.handleSubmit}
            title={isViewMode ? "User Details" : mode === "create" ? "Create New User" : "Update User"}
            description={isViewMode ? "Viewing detailed information" : "Update the user information"}
            mode={mode}
            isLoading={isLoading}
            isValid={formik.isValid && formik.dirty}
            size="lg"
        >
            <div className="space-y-4">

                {/* Full Name */}
                <FormGroup>
                    <label>Full Name *</label>
                    <input
                        type="text"
                        name="fullName"
                        value={formik.values.fullName || ""}
                        onChange={formik.handleChange}
                        onBlur={formik.handleBlur}
                        placeholder="Enter full name"
                        disabled={isViewMode || isLoading}
                        className={formik.touched.fullName && formik.errors.fullName ? "border-red-500 text-slate-200" : "text-slate-200"}
                    />
                    {formik.touched.fullName && formik.errors.fullName && (
                        <span className="text-red-500 text-sm mt-1">{formik.errors.fullName}</span>
                    )}
                </FormGroup>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormGroup>
                        <label>Email *</label>
                        <input
                            type="email"
                            name="email"
                            value={formik.values.email || ""}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            placeholder="user@domain.com"
                            disabled={isViewMode || isLoading || mode === "edit"}
                            className={`${formik.touched.email && formik.errors.email ? "border-red-500" : ""} ${mode === 'edit' ? 'opacity-50 cursor-not-allowed' : ''} text-slate-200`}
                        />
                        {formik.touched.email && formik.errors.email && (
                            <span className="text-red-500 text-sm mt-1">{formik.errors.email}</span>
                        )}
                    </FormGroup>

                    {mode === "create" && (
                        <FormGroup>
                            <label>Password *</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={formik.values.password || ""}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    placeholder="Minimum 8 characters"
                                    disabled={isLoading}
                                    className={cn(
                                        "w-full pr-10 text-slate-200",
                                        formik.touched.password && formik.errors.password ? "border-red-500" : ""
                                    )}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            {formik.touched.password && formik.errors.password && (
                                <span className="text-red-500 text-sm mt-1">{formik.errors.password}</span>
                            )}
                        </FormGroup>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormGroup>
                        <label>Phone Number *</label>
                        <input
                            type="text"
                            name="phoneNumber"
                            value={formik.values.phoneNumber || ""}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            placeholder="0901234567"
                            disabled={isViewMode || isLoading}
                            className={formik.touched.phoneNumber && formik.errors.phoneNumber ? "border-red-500 text-slate-200" : "text-slate-200"}
                        />
                        {formik.touched.phoneNumber && formik.errors.phoneNumber && (
                            <span className="text-red-500 text-sm mt-1">{formik.errors.phoneNumber}</span>
                        )}
                    </FormGroup>

                    <FormGroup>
                        <label>Role *</label>
                        <FilterSelect
                            value={formik.values.roleName || ""}
                            onValueChange={(value) => formik.setFieldValue("roleName", value)}
                            placeholder="Select a role"
                            options={availableRoles.map((role) => ({ value: role, label: role }))}
                            disabled={isViewMode || isLoading || isLoadingRoles}
                            showAllOption={false}
                            className={formik.touched.roleName && formik.errors.roleName ? "border-red-500 text-slate-200" : "text-slate-200"}
                        />
                        {formik.touched.roleName && formik.errors.roleName && (
                            <span className="text-red-500 text-sm mt-1">{formik.errors.roleName}</span>
                        )}
                    </FormGroup>
                </div>

                {(mode === "edit" || isViewMode) && (
                    <FormGroup>
                        <label>Status *</label>
                        <FilterSelect
                            value={formik.values.status || "ACTIVE"}
                            onValueChange={(value) => formik.setFieldValue("status", value)}
                            placeholder="Select status"
                            options={[
                                { value: "ACTIVE", label: "ACTIVE" },
                                { value: "INACTIVE", label: "INACTIVE" },
                            ]}
                            disabled={isViewMode || isLoading}
                            showAllOption={false}
                            className={`${isViewMode ? 'opacity-80 bg-slate-900 border-transparent cursor-default' : ''} text-slate-200`}
                        />
                    </FormGroup>
                )}

            </div>
        </FormModal>
    );
};

export default UserFormModal;