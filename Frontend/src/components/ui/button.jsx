import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  // Base styles - áp dụng cho tất cả buttons
  [
    "inline-flex items-center justify-center gap-2",
    "whitespace-nowrap rounded-md text-sm font-medium",
    "transition-all duration-200 ease-in-out",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
    "disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0",
    "cursor-pointer select-none shrink-0",
  ],
  {
    variants: {
      variant: {
        // BASIC VARIANTS
        // Default - Primary button
        default:
          "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90 focus-visible:ring-primary",

        // Secondary - Less prominent actions
        secondary:
          "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80 focus-visible:ring-secondary",

        // Destructive - Dangerous actions (Solid)
        destructive:
          "bg-red-600 text-white shadow-sm hover:bg-red-700 focus-visible:ring-red-500",

        // Outline - Bordered button
        outline:
          "border border-input bg-background shadow-xs hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring",

        // Ghost - Minimal button
        ghost:
          "bg-transparent hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring",

        // Link - Text link style
        link: "text-primary underline-offset-4 hover:underline focus-visible:ring-primary",

        // SEMANTIC VARIANTS - OilRig Specific
        // Primary Blue - Main action color (matches project's blue accent #3b82f6)
        "primary-blue":
          "bg-blue-600 text-white shadow-sm hover:bg-blue-700 focus-visible:ring-blue-500",

        // Accent Orange - Sidebar/Brand accent color (#ff8c42)
        accent:
          "bg-orange-500 text-white shadow-sm hover:bg-orange-600 focus-visible:ring-orange-400",

        // Cyan - Focus/Highlight color for Oil & Gas theme
        cyan:
          "bg-cyan-600 text-white shadow-sm hover:bg-cyan-700 focus-visible:ring-cyan-500",

        // Success - Positive actions (Approve, Confirm, Save)
        success:
          "bg-green-600 text-white shadow-sm hover:bg-green-700 focus-visible:ring-green-500",

        // Warning - Alert/Caution actions (Acknowledge Alert)
        warning:
          "bg-amber-500 text-white shadow-sm hover:bg-amber-600 focus-visible:ring-amber-400",

        // Info - Informational actions (View Details, View Info)
        info: "bg-blue-600 text-white shadow-sm hover:bg-blue-700 focus-visible:ring-blue-500",

        // OUTLINE SEMANTIC VARIANTS
        // Outline Destructive - Reject, Decline, Cancel
        "outline-destructive":
          "border-2 border-red-500 text-red-600 bg-transparent hover:bg-red-50 hover:border-red-600 focus-visible:ring-red-500",

        // Outline Success - Mark as done, Verify
        "outline-success":
          "border-2 border-green-500 text-green-600 bg-transparent hover:bg-green-50 hover:border-green-600 focus-visible:ring-green-500",

        // Outline Warning - Dismiss warning, Snooze alert
        "outline-warning":
          "border-2 border-amber-500 text-amber-600 bg-transparent hover:bg-amber-50 hover:border-amber-600 focus-visible:ring-amber-400",

        // Outline Info - More info, Learn more, Help
        "outline-info":
          "border-2 border-blue-500 text-blue-600 bg-transparent hover:bg-blue-50 hover:border-blue-600 focus-visible:ring-blue-500",

        // Outline Accent - Orange outline variant
        "outline-accent":
          "border-2 border-orange-500 text-orange-600 bg-transparent hover:bg-orange-50 hover:border-orange-600 focus-visible:ring-orange-400",

        // Outline Cyan - Cyan outline variant
        "outline-cyan":
          "border-2 border-cyan-500 text-cyan-600 bg-transparent hover:bg-cyan-50 hover:border-cyan-600 focus-visible:ring-cyan-500",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        xs: "h-6 gap-1 rounded-md px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        xl: "h-12 rounded-md px-8 text-base",
        icon: "size-9",
        "icon-xs": "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
