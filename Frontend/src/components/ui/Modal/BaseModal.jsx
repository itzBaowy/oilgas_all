import React from "react";
import {
  Dialog,
  DialogContent,
  DialogPortal,
  DialogOverlay,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import * as VisuallyHidden from "@radix-ui/react-visually-hidden";

// BASE MODAL COMPONENT
/**
 * BaseModal - Foundation modal component
 *
 * @param {boolean} isOpen - Control modal visibility
 * @param {function} onClose - Callback when modal closes
 * @param {string} size - Modal size: 'sm' | 'md' | 'lg' | 'xl' | 'full'
 * @param {boolean} showCloseButton - Show/hide close button (default: true)
 * @param {boolean} closeOnOverlayClick - Close when clicking overlay (default: true)
 * @param {React.ReactNode} children - Modal content
 * @param {string} className - Additional classes for content wrapper
 */
const BaseModal = ({
  isOpen,
  onClose,
  size = "md",
  showCloseButton = true,
  closeOnOverlayClick = true,
  children,
  className,
}) => {
  // Size configurations
  const sizeClasses = {
    sm: "max-w-sm",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
    full: "max-w-[90vw]",
  };

  const handleOpenChange = (open) => {
    if (!open && closeOnOverlayClick) {
      onClose?.();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogPortal>
        <DialogOverlay className="bg-black/70 backdrop-blur-sm" />
        <DialogContent
          hideCloseButton={!showCloseButton}
          className={cn(
            // Base styles
            "fixed left-[50%] top-[50%] z-50 translate-x-[-50%] translate-y-[-50%]",
            "w-full p-0 gap-0",
            // Dark theme - matching existing ConfirmModal
            "bg-background border-border",
            "rounded-lg shadow-2xl",
            // Animation - zoom từ trung tâm
            "duration-200",
            "data-[state=open]:animate-in data-[state=closed]:animate-out",
            "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
            "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
            // Size
            sizeClasses[size] || sizeClasses.md,
            className
          )}
          onPointerDownOutside={(e) => {
            if (!closeOnOverlayClick) {
              e.preventDefault();
            }
          }}
        >
          {/* Hidden DialogTitle for accessibility */}
          <VisuallyHidden.Root>
            <DialogTitle>Modal Dialog</DialogTitle>
          </VisuallyHidden.Root>
          {children}
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
};

// SUB-COMPONENTS

/**
 * Modal.Header - Header section with optional border
 */
const Header = ({ children, className, showBorder = true }) => (
  <div
    className={cn(
      "px-6 pt-6 pb-4",
      showBorder && "border-b border-gray-800",
      className
    )}
  >
    {children}
  </div>
);

/**
 * Modal.Title - Modal title text
 */
const Title = ({ children, className }) => (
  <h2
    className={cn(
      "text-xl font-semibold text-foreground",
      "pr-8", // Space for close button
      className
    )}
  >
    {children}
  </h2>
);

/**
 * Modal.Description - Subtitle/description text
 */
const Description = ({ children, className }) => (
  <p className={cn("text-sm text-foreground mt-1", className)}>
    {children}
  </p>
);

/**
 * Modal.Body - Main content area with scroll support
 */
const Body = ({ children, className, maxHeight = "60vh" }) => (
  <div
    className={cn(
      "px-6 py-4",
      "overflow-y-auto",
      className
    )}
    style={{ maxHeight }}
  >
    {children}
  </div>
);

/**
 * Modal.Footer - Footer section for actions
 */
const Footer = ({ children, className, showBorder = true }) => (
  <div
    className={cn(
      "px-6 py-4",
      "flex items-center justify-end gap-3",
      showBorder && "border-t border-gray-800",
      className
    )}
  >
    {children}
  </div>
);

/**
 * Modal.Section - Content section with title
 */
const Section = ({ title, children, className }) => (
  <div className={cn("mb-6 last:mb-0", className)}>
    {title && (
      <h3 className="text-sm font-medium text-gray-400 mb-3 uppercase tracking-wide">
        {title}
      </h3>
    )}
    {children}
  </div>
);


// EXPORTS
BaseModal.Header = Header;
BaseModal.Title = Title;
BaseModal.Description = Description;
BaseModal.Body = Body;
BaseModal.Footer = Footer;
BaseModal.Section = Section;

export { BaseModal };
export default BaseModal;
