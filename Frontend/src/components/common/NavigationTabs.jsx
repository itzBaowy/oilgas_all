import React from "react";
import { cn } from "@/lib/utils";

/**
 * NavigationTabs - Component thanh navigation tabs có thể tái sử dụng
 * 
 * @param {Array} tabs - Mảng các tab objects với structure: 
 *   [{ id: string, label: string, icon: Component (optional) }]
 * @param {string} activeTab - ID của tab đang active
 * @param {Function} onTabChange - Callback khi click vào tab, nhận tab object làm parameter
 * @param {string} variant - Style variant: "pill" (default) hoặc "underline"
 * @param {string} size - Kích thước: "sm", "md" (default), "lg"
 * @param {boolean} fullWidth - Tab có chiếm full width không (default: false)
 * @param {string} className - Custom className cho container
 * 
 * @example
 * // Sử dụng với icon
 * const tabs = [
 *   { id: "overview", label: "Overview", icon: User },
 *   { id: "security", label: "Security", icon: Lock }
 * ];
 * <NavigationTabs tabs={tabs} activeTab="overview" onTabChange={handleTabChange} />
 * 
 * // Sử dụng không có icon
 * const simpleTabs = [
 *   { id: "all", label: "All" },
 *   { id: "active", label: "Active" }
 * ];
 * <NavigationTabs tabs={simpleTabs} activeTab="all" onTabChange={handleTabChange} variant="underline" />
 */
const NavigationTabs = ({
  tabs,
  activeTab,
  onTabChange,
  variant = "pill",
  size = "md",
  fullWidth = false,
  className
}) => {
  const handleTabClick = (tab) => {
    if (onTabChange && !tab.disabled) {
      onTabChange(tab);
    }
  };

  // Size classes
  const sizeClasses = {
    sm: "px-3 py-1.5 text-[13px] gap-1.5",
    md: "px-4 py-2 text-sm gap-2",
    lg: "px-5 py-3 text-base gap-3"
  };

  const iconSizeClasses = {
    sm: "w-3.5 h-3.5",
    md: "w-4 h-4",
    lg: "w-5 h-5"
  };

  // Container classes based on variant
  const containerClasses = cn(
    "flex items-center",
    variant === "pill"
      ? "gap-1 border-0 border-border rounded-full p-1.5 bg-muted/60"
      : "gap-10 border-b border-border", fullWidth ? "justify-stretch w-full" : "justify-start w-auto",
    className
  );

  return (
    <div className={containerClasses}>
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        // Tab button classes
        const tabClasses = cn(
          "flex items-center justify-center whitespace-nowrap transition-all duration-200 ease-in-out font-lexend font-medium",
          sizeClasses[size],

          // Full width
          fullWidth ? "flex-1" : "flex-none",

          // Variant: pill
          variant === "pill" && [
            "rounded-full",
            isActive && "bg-orange-500 text-white",
            !isActive && "bg-transparent text-gray-500 dark:text-gray-400",
            !tab.disabled && !isActive && "hover:text-orange-500 hover:bg-orange-50 dark:hover:bg-orange-500/10",
            !tab.disabled && isActive && "hover:bg-orange-600"
          ],

          // Variant: underline
          variant === "underline" && [
            "rounded-none -mb-px",
            isActive && "border-b-2 border-orange-500 text-orange-500 font-semibold",
            !isActive && "border-b-2 border-transparent text-muted-foreground font-medium",
            !tab.disabled && !isActive && "hover:bg-muted/50 hover:text-foreground hover:border-muted-foreground"
          ],

          // Disabled state
          tab.disabled && "opacity-50 cursor-not-allowed",
          !tab.disabled && "cursor-pointer"
        );

        return (
          <button
            key={tab.id}
            className={tabClasses}
            onClick={() => handleTabClick(tab)}
            disabled={tab.disabled}
          >
            {Icon && <Icon className={cn("flex-shrink-0", iconSizeClasses[size])} />}
            {tab.label}
          </button>
        );
      })}
    </div>
  );
};

export default NavigationTabs;

