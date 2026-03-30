import React, { useState, useEffect } from "react";
import { X, Shield, Users, Warehouse, Package, Wrench, Activity, Droplet } from "lucide-react";
import { useCreateRole, useUpdateRole } from "@/hooks/AdminHooks/useRole";
import { useNotification } from "@/components/common/NotificationStack";
import { ROLE_MESSAGES } from "@/messages/toastConstants";
import { Button } from "@/components/ui/button";
import {
  autoAddDependencies,
  canRemovePermission,
} from "@/validation/RolePermissionValidation";

// Styled Components
import {
  ModalOverlay,
  ModalContainer,
  ModalHeader,
  ModalTitle,
  ModalBody,
  ModalFooter,
  FormGroup,
  FormLabel,
  FormInput,
  FormTextarea,
  PermissionSection,
  PermissionCategoryTitle,
  PermissionGrid,
  PermissionCheckbox,
  LoadingSpinner,
  LoadingContainer,
} from "./styles/Role.styled";


const PERMISSION_CATEGORIES = [
  {
    id: "user_management",
    name: "User Management",
    icon: Users,
    color: "#3b82f6",
    permissions: [
      { key: "VIEW_USER", label: "View Users" },
      { key: "CREATE_USER", label: "Create Users" },
      { key: "EDIT_USER", label: "Edit Users" },
      { key: "DELETE_USER", label: "Delete Users" },
    ],
  },
  {
    id: "role_management",
    name: "Role Management",
    icon: Shield,
    color: "#a855f7",
    permissions: [
      { key: "VIEW_ROLE", label: "View Roles" },
      { key: "CREATE_ROLE", label: "Create Roles" },
      { key: "EDIT_ROLE", label: "Edit Roles" },
      { key: "UPDATE_ROLE", label: "Update Roles" },
      { key: "DELETE_ROLE", label: "Delete Roles" },
      { key: "MANAGE_PERMISSION", label: "Manage Permissions" },
    ],
  },
  {
    id: "warehouse",
    name: "Warehouse Management",
    icon: Warehouse,
    color: "#10b981",
    permissions: [
      { key: "VIEW_WAREHOUSE", label: "View Warehouse" },
      { key: "CREATE_WAREHOUSE", label: "Create Warehouse" },
      { key: "EDIT_WAREHOUSE", label: "Edit Warehouse" },
      { key: "DELETE_WAREHOUSE", label: "Delete Warehouse" },
    ],
  },
  {
    id: "inventory",
    name: "Inventory Management",
    icon: Package,
    color: "#06b6d4",
    permissions: [
      { key: "VIEW_INVENTORY", label: "View Inventory" },
      { key: "RECEIVE_INVENTORY", label: "Receive Inventory" },
      { key: "DISPATCH_INVENTORY", label: "Dispatch Inventory" },
    ],
  },
  {
    id: "equipment",
    name: "Equipment Management",
    icon: Wrench,
    color: "#f59e0b",
    permissions: [
      { key: "VIEW_EQUIPMENT", label: "View Equipment" },
      { key: "CREATE_EQUIPMENT", label: "Create Equipment" },
      { key: "EDIT_EQUIPMENT", label: "Edit Equipment" },
      { key: "DELETE_EQUIPMENT", label: "Delete Equipment" },
    ],
  },
  {
    id: "instrument",
    name: "Instrument",
    icon: Activity,
    color: "#ef4444",
    permissions: [
      { key: "VIEW_INSTRUMENT", label: "View Instrument" },
      { key: "CREATE_INSTRUMENT", label: "Create Instrument" },
      { key: "EDIT_INSTRUMENT", label: "Edit Instrument" },
      { key: "DELETE_INSTRUMENT", label: "Delete Instrument" },
    ],
  },
  {
    id: "maintenance",
    name: "Maintenance",
    icon: Wrench,
    color: "#8b5cf6",
    permissions: [
      { key: "VIEW_MAINTENANCE_SCHEDULE", label: "View Maintenance Schedule" },
      { key: "ASSIGN_ENGINEER", label: "Assign Engineer" },
      { key: "TRACK_MAINTENANCE_PROCESS", label: "Track Maintenance Process" },
    ],
  },
  {
    id: "engineer_workspace",
    name: "Engineer Workspace",
    icon: Activity,
    color: "#0ea5e9",
    permissions: [
      { key: "VIEW_MY_TASKS", label: "View My Tasks" },
      { key: "HANDLE_TASK", label: "Handle Assigned Tasks" },
    ],
  },
  {
    id: "oil_management",
    name: "Oil Management",
    icon: Droplet,
    color: "#f97316",
    permissions: [
      { key: "VIEW_OIL_TRANSACTIONS", label: "View Oil Transactions" },
      { key: "EXTRACT_OIL", label: "Extract Oil" },
      { key: "DISPATCH_OIL", label: "Dispatch Oil (Instrument → Warehouse)" },
      { key: "TRANSFER_OIL", label: "Transfer Oil (Warehouse → Warehouse)" },
      { key: "VIEW_OIL_OUTPUT", label: "View Oil Output" },
      { key: "MONITOR_OIL_OUTPUT", label: "Monitor Oil Output" },
      { key: "VIEW_OIL_TANK_STATUS", label: "View Oil Tank Status" },
    ],
  },
];

/**
 * RoleFormModal - Create/Edit Role Modal
 * Handles both creating new roles and editing existing ones
 */
const RoleFormModal = ({ isOpen, onClose, role, mode = "create" }) => {
  const { showSuccess, showError } = useNotification();
  const createMutation = useCreateRole();
  const updateMutation = useUpdateRole();

  // Form state - initialize based on mode and role
  const getInitialFormData = () => {
    if (mode === "edit" && role) {
      return {
        name: role.name || "",
        description: role.description || "",
        permissions: role.permissions || [],
      };
    }
    return {
      name: "",
      description: "",
      permissions: [],
    };
  };

  const [formData, setFormData] = useState(getInitialFormData);
  const [errors, setErrors] = useState({});

  // Reset form when modal opens/closes or mode/role changes
  useEffect(() => {
    if (isOpen) {
      setFormData(getInitialFormData());
      setErrors({});
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, mode, role?.id]);

  // Handle input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  // Handle permission toggle
  const handlePermissionToggle = (permissionKey, category) => {
    setFormData((prev) => {
      let currentPermissions = prev.permissions || [];
      const hasPermission = currentPermissions.includes(permissionKey);

      let updatedPermissions;

      if (hasPermission) {
        // Khi BỎ CHỌN permission - kiểm tra xem có permission nào phụ thuộc vào nó không
        const { canRemove, affectedLabels } = canRemovePermission(
          currentPermissions,
          permissionKey
        );

        if (!canRemove) {
          // Có permission khác đang phụ thuộc vào permission này
          showError(
            "Cannot Remove Permission",
            `"${permissionKey}" is required by: ${affectedLabels.join(", ")}. Please remove those first.`
          );
          return prev; // Không cho phép bỏ chọn
        }

        // Nếu có thể bỏ chọn
        updatedPermissions = currentPermissions.filter(
          (p) => p !== permissionKey
        );

        // Nếu bỏ VIEW → remove toàn bộ permission trong module
        if (permissionKey.startsWith("VIEW_")) {
          const categoryKeys = category.permissions.map((p) => p.key);
          updatedPermissions = updatedPermissions.filter(
            (p) => !categoryKeys.includes(p)
          );
        }
      } else {
        // Khi CHỌN permission - tự động thêm các dependencies (không hiển thị notification)
        updatedPermissions = autoAddDependencies(currentPermissions, permissionKey);
      }

      return {
        ...prev,
        permissions: updatedPermissions,
      };
    });
  };

  const isPermissionSelected = (permissionKey) => {
    return formData.permissions.includes(permissionKey);
  };

  const isViewPermissionSelected = (category) => {
    const viewPermission = category.permissions.find((p) =>
      p.key.startsWith("VIEW_")
    );
    return viewPermission
      ? formData.permissions.includes(viewPermission.key)
      : false;
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Role name is required";
    } else if (formData.name.length < 3) {
      newErrors.name = "Role name must be at least 3 characters";
    } else if (formData.name.length > 50) {
      newErrors.name = "Role name cannot exceed 50 characters";
    }

    if (formData.permissions.length === 0) {
      newErrors.permissions = "Please select at least one permission";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      showError(
        ROLE_MESSAGES.VALIDATION.NAME_REQUIRED.title,
        "Please fix the errors in the form."
      );
      return;
    }

    try {
      if (mode === "edit") {
        await updateMutation.mutateAsync({
          roleId: role.id,
          data: {
            name: formData.name,
            description: formData.description,
            permissions: formData.permissions,
          },
        });
        showSuccess(
          ROLE_MESSAGES.UPDATE.SUCCESS.title,
          ROLE_MESSAGES.UPDATE.SUCCESS.message
        );
      } else {
        await createMutation.mutateAsync({
          name: formData.name,
          description: formData.description,
          permissions: formData.permissions,
        });
        showSuccess(
          ROLE_MESSAGES.CREATE.SUCCESS.title,
          ROLE_MESSAGES.CREATE.SUCCESS.message
        );
      }
      onClose();
    } catch (error) {
      const errorMessage = error?.response?.data?.message || error?.message;
      showError(
        mode === "edit"
          ? ROLE_MESSAGES.UPDATE.ERROR.title
          : ROLE_MESSAGES.CREATE.ERROR.title,
        errorMessage ||
        (mode === "edit"
          ? ROLE_MESSAGES.UPDATE.ERROR.message
          : ROLE_MESSAGES.CREATE.ERROR.message)
      );
    }
  };

  const handleClose = () => {
    if (!createMutation.isPending && !updateMutation.isPending) {
      onClose();
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  if (!isOpen) return null;

  return (
    <ModalOverlay onClick={handleClose}>
      <ModalContainer
        $maxWidth="800px"
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] flex flex-col overflow-hidden"
      >
        <ModalHeader className="flex-shrink-0">
          <ModalTitle>
            {mode === "edit" ? "Edit Role" : "Create New Role"}
          </ModalTitle>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={handleClose}
            disabled={isLoading}
          >
            <X size={20} />
          </Button>
        </ModalHeader>

        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
          <ModalBody className="flex-1 overflow-y-auto overflow-x-hidden">
            <div style={{ marginBottom: "32px" }}>
              <h3 style={{ fontSize: "16px", fontWeight: "600", color: "hsl(var(--foreground))", marginBottom: "16px" }}>
                Role Information
              </h3>

              <FormGroup>
                <FormLabel>
                  Role Name <span>*</span>
                </FormLabel>
                <FormInput
                  type="text"
                  name="name"
                  placeholder="Enter role name"
                  value={formData.name}
                  onChange={handleInputChange}
                  disabled={isLoading}
                />
                {errors.name && (
                  <p style={{ color: "#ef4444", fontSize: "12px", marginTop: "4px" }}>
                    {errors.name}
                  </p>
                )}
              </FormGroup>

              <FormGroup>
                <FormLabel>Description</FormLabel>
                <FormTextarea
                  name="description"
                  placeholder="Brief description of the role"
                  value={formData.description}
                  onChange={handleInputChange}
                  disabled={isLoading}
                />
              </FormGroup>
            </div>

            <div>
              <h3 style={{ fontSize: "16px", fontWeight: "600", color: "hsl(var(--foreground))", marginBottom: "16px" }}>
                Role Permissions
              </h3>
              <p style={{ fontSize: "13px", color: "#9ca3af", marginBottom: "20px" }}>
                Select the permissions that this role should have access to
              </p>

              {errors.permissions && (
                <p style={{ color: "#ef4444", fontSize: "12px", marginBottom: "16px" }}>
                  {errors.permissions}
                </p>
              )}

              {PERMISSION_CATEGORIES.map((category) => {
                const Icon = category.icon;
                return (
                  <PermissionSection key={category.id}>
                    <PermissionCategoryTitle>
                      <Icon size={18} style={{ color: category.color }} />
                      {category.name}
                    </PermissionCategoryTitle>
                    <PermissionGrid>
                      {category.permissions.map((permission) => (
                        <PermissionCheckbox key={permission.key}>
                          <input
                            type="checkbox"
                            checked={isPermissionSelected(permission.key)}
                            onChange={() => handlePermissionToggle(permission.key, category)}
                            disabled={
                              isLoading ||
                              (
                                !permission.key.startsWith("VIEW_") &&
                                !isViewPermissionSelected(category)
                              )
                            }
                          />
                          <span>{permission.label}</span>
                        </PermissionCheckbox>
                      ))}
                    </PermissionGrid>
                  </PermissionSection>
                );
              })}

              <p style={{ fontSize: "12px", color: "#6b7280", marginTop: "16px", fontStyle: "italic" }}>
                6 modules, {PERMISSION_CATEGORIES.reduce((acc, cat) => acc + cat.permissions.length, 0)} permissions available
              </p>
            </div>
          </ModalBody>

          <ModalFooter className="flex-shrink-0">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary-blue"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <LoadingSpinner style={{ width: "16px", height: "16px", borderWidth: "2px" }} />
                  {mode === "edit" ? "Updating..." : "Creating..."}
                </>
              ) : (
                mode === "edit" ? "Update Role" : "Create Role"
              )}
            </Button>
          </ModalFooter>
        </form>
      </ModalContainer>
    </ModalOverlay>
  );
};

export default RoleFormModal;