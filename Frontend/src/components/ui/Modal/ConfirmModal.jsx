import React from "react";
import { Loader2, AlertTriangle, Trash2, CheckCircle, Info, HelpCircle } from "lucide-react";
import { BaseModal } from "./BaseModal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// CONFIRM MODAL COMPONENT
/**
 * Theme configurations for different variants
 */
const VARIANTS = {
  danger: {
    icon: Trash2,
    iconBg: "bg-red-900/30",
    iconColor: "text-red-400",
    alertBg: "bg-red-950/50",
    alertBorder: "border-red-900/50",
    titleColor: "text-red-400",
    buttonVariant: "destructive",
  },
  warning: {
    icon: AlertTriangle,
    iconBg: "bg-amber-900/30",
    iconColor: "text-amber-400",
    alertBg: "bg-amber-950/50",
    alertBorder: "border-amber-900/50",
    titleColor: "text-amber-400",
    buttonVariant: "warning",
  },
  success: {
    icon: CheckCircle,
    iconBg: "bg-green-900/30",
    iconColor: "text-green-400",
    alertBg: "bg-green-950/50",
    alertBorder: "border-green-900/50",
    titleColor: "text-green-400",
    buttonVariant: "success",
  },
  info: {
    icon: Info,
    iconBg: "bg-blue-900/30",
    iconColor: "text-blue-400",
    alertBg: "bg-blue-950/50",
    alertBorder: "border-blue-900/50",
    titleColor: "text-blue-400",
    buttonVariant: "info",
  },
  question: {
    icon: HelpCircle,
    iconBg: "bg-cyan-900/30",
    iconColor: "text-cyan-400",
    alertBg: "bg-cyan-950/50",
    alertBorder: "border-cyan-900/50",
    titleColor: "text-cyan-400",
    buttonVariant: "info",
  },
};

/**
 * ConfirmModal - Modal for confirmation dialogs
 *
 * @param {boolean} isOpen - Control modal visibility
 * @param {function} onClose - Callback when modal closes
 * @param {function} onConfirm - Callback when confirmed
 * @param {string} title - Modal title
 * @param {string} alertTitle - Alert box title
 * @param {string} message - Confirmation message
 * @param {string} variant - 'danger' | 'warning' | 'success' | 'info' | 'question'
 * @param {string} confirmText - Confirm button text
 * @param {string} cancelText - Cancel button text
 * @param {boolean} isLoading - Loading state
 */
const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirm Action",
  alertTitle = "Warning",
  message = "Are you sure you want to proceed?",
  variant = "danger",
  confirmText = "Confirm",
  cancelText = "Cancel",
  isLoading = false,
}) => {
  // Get variant configuration
  const config = VARIANTS[variant] || VARIANTS.danger;
  const IconComponent = config.icon;

  // Handle confirm action
  const handleConfirm = () => {
    if (!isLoading) {
      onConfirm?.();
    }
  };

  // Handle close (prevent when loading)
  const handleClose = () => {
    if (!isLoading) {
      onClose?.();
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={handleClose}
      size="sm"
      closeOnOverlayClick={!isLoading}
    >
      {/* Header */}
      <BaseModal.Header showBorder={false}>
        <BaseModal.Title>{title}</BaseModal.Title>
      </BaseModal.Header>

      {/* Body - Alert Box */}
      <BaseModal.Body maxHeight="none">
        <div
          className={cn(
            "rounded-lg p-4",
            "border",
            config.alertBg,
            config.alertBorder
          )}
        >
          <div className="flex gap-4">
            {/* Icon */}
            <div
              className={cn(
                "flex-shrink-0 w-10 h-10 rounded-full",
                "flex items-center justify-center",
                config.iconBg
              )}
            >
              <IconComponent className={cn("h-5 w-5", config.iconColor)} />
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <h4 className={cn("text-sm font-medium mb-1", config.titleColor)}>
                {alertTitle}
              </h4>
              <p className="text-sm text-foreground leading-relaxed">
                {message}
              </p>
            </div>
          </div>
        </div>
      </BaseModal.Body>

      {/* Footer */}
      <BaseModal.Footer showBorder={false}>
        <Button
          type="button"
          variant="ghost"
          onClick={handleClose}
          disabled={isLoading}
          className="text-gray-300 hover:text-white hover:bg-gray-800"
        >
          {cancelText}
        </Button>
        <Button
          type="button"
          variant={config.buttonVariant}
          onClick={handleConfirm}
          disabled={isLoading}
          className="min-w-[100px]"
        >
          {isLoading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
          {confirmText}
        </Button>
      </BaseModal.Footer>
    </BaseModal>
  );
};

// USAGE EXAMPLE
/*
import { ConfirmModal } from "@/components/ui/Modal";
import { DELETE_MESSAGES } from "@/messages/toastConstants";

function DeleteUserButton({ user, onDelete }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleDelete = async () => {
    setIsLoading(true);
    try {
      await deleteUser(user.id);
      setIsOpen(false);
      onDelete?.();
    } finally {
      setIsLoading(false);
    }
  };

  const msg = DELETE_MESSAGES.USER;

  return (
    <>
      <button onClick={() => setIsOpen(true)}>Delete</button>
      
      <ConfirmModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        onConfirm={handleDelete}
        title={msg.title}
        alertTitle={msg.warningTitle}
        message={msg.message}
        variant="danger"
        confirmText={msg.confirmButton}
        cancelText={msg.cancelButton}
        isLoading={isLoading}
      />
    </>
  );
}
*/

export { ConfirmModal };
export default ConfirmModal;
