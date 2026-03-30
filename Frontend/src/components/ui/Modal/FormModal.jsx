import React from "react";
import { Loader2 } from "lucide-react";
import { BaseModal } from "./BaseModal";
import { Button } from "@/components/ui/button";

// FORM MODAL COMPONENT

/**
 * FormModal - Modal for form-based operations
 *
 * @param {boolean} isOpen - Control modal visibility
 * @param {function} onClose - Callback when modal closes
 * @param {function} onSubmit - Form submission handler
 * @param {string} title - Modal title
 * @param {string} description - Optional description
 * @param {string} mode - 'create' | 'edit' | 'view'
 * @param {boolean} isLoading - Loading state
 * @param {boolean} isValid - Form validation state
 * @param {string} submitText - Submit button text
 * @param {string} cancelText - Cancel button text
 * @param {string} size - Modal size
 * @param {React.ReactNode} children - Form content
 */
const FormModal = ({
  isOpen,
  onClose,
  onSubmit,
  title,
  description,
  mode = "create",
  isLoading = false,
  isValid = true,
  submitText,
  cancelText,
  size = "md",
  children,
}) => {

  const finalCancelText = cancelText || (mode === "view" ? "Close" : "Cancel");

  const defaultSubmitText = {
    create: "Create",
    edit: "Save Changes",
    view: "Close",
  };

  const finalSubmitText = submitText || defaultSubmitText[mode] || "Submit";

  // Handle form submission
  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!isLoading && isValid) {
      onSubmit?.();
    }
  };

  // Prevent closing while loading
  const handleClose = () => {
    if (!isLoading) {
      onClose?.();
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={handleClose}
      size={size}
      closeOnOverlayClick={!isLoading}
    >
      <form onSubmit={handleSubmit}>
        {/* Header */}
        <BaseModal.Header>
          <BaseModal.Title>{title}</BaseModal.Title>
          {description && (
            <BaseModal.Description>{description}</BaseModal.Description>
          )}
        </BaseModal.Header>

        {/* Body - Form Content */}
        <BaseModal.Body>
          {children}
        </BaseModal.Body>

        {/* Footer - Actions */}
        <BaseModal.Footer>
          <Button
            type="button"
            variant="ghost"
            onClick={handleClose}
            disabled={isLoading}
            className="text-gray-300 hover:text-white hover:bg-gray-800"
          >
            {/* Dùng biến finalCancelText đã xử lý ở trên */}
            {finalCancelText}
          </Button>

          {mode !== "view" && (
            <Button
              type="submit"
              variant={mode === "create" ? "success" : "info"}
              disabled={isLoading || !isValid}
              className="min-w-[100px]"
            >
              {isLoading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              {finalSubmitText}
            </Button>
          )}
        </BaseModal.Footer>
      </form>
    </BaseModal>
  );
};

// ============================================
// USAGE EXAMPLE
// ============================================
/*
import { FormModal } from "@/components/ui/Modal";

function UserCreateModal({ isOpen, onClose }) {
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "" });

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      await createUser(formData);
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <FormModal
      isOpen={isOpen}
      onClose={onClose}
      onSubmit={handleSubmit}
      title="Create New User"
      description="Fill in the user details below"
      mode="create"
      isLoading={isLoading}
      size="lg"
    >
      <div className="space-y-4">
        <input 
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Name"
        />
        <input 
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          placeholder="Email"
        />
      </div>
    </FormModal>
  );
}
*/

export { FormModal };
export default FormModal;
