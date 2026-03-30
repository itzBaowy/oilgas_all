import React from "react";
import { BaseModal } from "./BaseModal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// VIEW MODAL COMPONENT
/**
 * ViewModal - Modal for displaying read-only information
 *
 * @param {boolean} isOpen - Control modal visibility
 * @param {function} onClose - Callback when modal closes
 * @param {string} title - Modal title
 * @param {string} description - Optional description
 * @param {string} size - Modal size (default: 'lg')
 * @param {function} onEdit - Optional edit callback (shows Edit button)
 * @param {React.ReactNode} children - View content
 */
const ViewModal = ({
  isOpen,
  onClose,
  title,
  description,
  size = "lg",
  onEdit,
  children,
}) => {
  return (
    <BaseModal isOpen={isOpen} onClose={onClose} size={size}>
      {/* Header */}
      <BaseModal.Header>
        <BaseModal.Title>{title}</BaseModal.Title>
        {description && (
          <BaseModal.Description>{description}</BaseModal.Description>
        )}
      </BaseModal.Header>

      {/* Body - View Content */}
      <BaseModal.Body maxHeight="65vh">
        {children}
      </BaseModal.Body>

      {/* Footer */}
      <BaseModal.Footer>
        {onEdit && (
          <Button
            type="button"
            variant="outline-cyan"
            onClick={onEdit}
          >
            Edit
          </Button>
        )}
        <Button
          type="button"
          variant="ghost"
          onClick={onClose}
          className="text-foreground hover:text-white hover:bg-gray-800"
        >
          Close
        </Button>
      </BaseModal.Footer>
    </BaseModal>
  );
};


// VIEW MODAL SUB-COMPONENTS

/**
 * InfoRow - Single row of label-value pair
 */
const InfoRow = ({ label, value, className }) => (
  <div className={cn("flex flex-col sm:flex-row sm:items-start gap-1 sm:gap-4 py-2", className)}>
    <dt className="text-sm text-foreground sm:w-1/3 flex-shrink-0">
      {label}
    </dt>
    <dd className="text-sm text-foreground sm:w-2/3 break-words">
      {value || <span className="text-gray-600 italic">Not provided</span>}
    </dd>
  </div>
);

/**
 * InfoGrid - Grid layout for multiple info rows
 */
const InfoGrid = ({ children, columns = 1, className }) => {
  const gridCols = {
    1: "grid-cols-1",
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
  };

  return (
    <dl className={cn("grid gap-x-6", gridCols[columns] || gridCols[1], className)}>
      {children}
    </dl>
  );
};

/**
 * Section - Titled section for grouping info
 */
const Section = ({ title, children, className }) => (
  <div className={cn("mb-6 last:mb-0", className)}>
    {title && (
      <h3 className="text-sm font-medium text-cyan-400 mb-3 pb-2 border-b border-gray-800">
        {title}
      </h3>
    )}
    {children}
  </div>
);

/**
 * Badge - Status or tag display
 */
const Badge = ({ children, variant = "default", className }) => {
  const variants = {
    default: "bg-gray-700 text-gray-300",
    success: "bg-green-900/50 text-green-400 border border-green-800",
    warning: "bg-amber-900/50 text-amber-400 border border-amber-800",
    danger: "bg-red-900/50 text-red-400 border border-red-800",
    info: "bg-blue-900/50 text-blue-400 border border-blue-800",
    primary: "bg-cyan-900/50 text-cyan-400 border border-cyan-800",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
        variants[variant] || variants.default,
        className
      )}
    >
      {children}
    </span>
  );
};

/**
 * Divider - Visual separator
 */
const Divider = ({ className }) => (
  <hr className={cn("border-gray-800 my-4", className)} />
);

// EXPORTS
ViewModal.InfoRow = InfoRow;
ViewModal.InfoGrid = InfoGrid;
ViewModal.Section = Section;
ViewModal.Badge = Badge;
ViewModal.Divider = Divider;

export { ViewModal };
export default ViewModal;

// USAGE EXAMPLE
/*
import { ViewModal } from "@/components/ui/Modal";

function UserViewModal({ isOpen, onClose, user, onEdit }) {
  return (
    <ViewModal
      isOpen={isOpen}
      onClose={onClose}
      title="User Details"
      description={`ID: ${user.id}`}
      onEdit={onEdit}
    >
      <ViewModal.Section title="Basic Information">
        <ViewModal.InfoGrid>
          <ViewModal.InfoRow label="Full Name" value={user.fullName} />
          <ViewModal.InfoRow label="Email" value={user.email} />
          <ViewModal.InfoRow label="Phone" value={user.phone} />
          <ViewModal.InfoRow 
            label="Status" 
            value={<ViewModal.Badge variant="success">Active</ViewModal.Badge>} 
          />
        </ViewModal.InfoGrid>
      </ViewModal.Section>

      <ViewModal.Section title="Role & Permissions">
        <ViewModal.InfoRow label="Role" value={user.role} />
      </ViewModal.Section>
    </ViewModal>
  );
}
*/
