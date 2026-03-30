import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const ALL_VALUE = "__all__";

/**
 * FilterSelect - Select component được style cho Filter section
 * Có animation slide-down, dark theme, dễ dùng
 *
 * @param {string} value - Giá trị hiện tại ("" = All)
 * @param {function} onValueChange - Callback khi value thay đổi
 * @param {string} placeholder - Placeholder/All option text (default: "Select...")
 * @param {Array} options - Mảng options: [{ value, label }] hoặc ["string"]
 * @param {string} className - Custom classes cho trigger
 * @param {boolean} disabled - Disable select
 * @param {boolean} showAllOption - Hiển thị option "All" (default: true)
 *
 * @example
 * <FilterSelect
 *   value={status}
 *   onValueChange={setStatus}
 *   placeholder="All Statuses"
 *   options={[
 *     { value: "Active", label: "Active" },
 *     { value: "Inactive", label: "Inactive" },
 *   ]}
 * />
 */
export function FilterSelect({
  value,
  onValueChange,
  placeholder = "Select...",
  options = [],
  className,
  disabled = false,
  showAllOption = true,
}) {
  const normalizedOptions = options.map((opt) =>
    typeof opt === "string" ? { value: opt, label: opt } : opt
  );

  const internalValue = value === "" ? ALL_VALUE : value;

  const handleValueChange = (newValue) => {
    onValueChange(newValue === ALL_VALUE ? "" : newValue);
  };

  return (
    <Select value={internalValue} onValueChange={handleValueChange} disabled={disabled}>
      <SelectTrigger
        className={cn(
          "h-10 w-full rounded-lg bg-background border-border",
          "px-3.5 py-2.5 text-sm text-foreground",
          "hover:border-gray-600 hover:bg-gray-750",
          "focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20",
          "focus:shadow-[0_0_20px_rgba(59,130,246,0.15)]",
          "transition-all duration-200 ease-out",
          "data-[placeholder]:text-gray-500",
          "disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent
        className={cn(
          "z-50 max-h-80 overflow-y-auto rounded-lg border border-gray-700 bg-background",
          "shadow-xl shadow-black/30",
          "data-[state=open]:animate-in data-[state=closed]:animate-out",
          "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
          "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
          "data-[side=bottom]:slide-in-from-top-2",
          "data-[side=top]:slide-in-from-bottom-2"
        )}
      >
        {showAllOption && (
          <SelectItem
            value={ALL_VALUE}
            className={cn(
              "cursor-pointer rounded-md px-3 py-2 text-sm text-foreground",
              "hover:bg-background hover:text-gray-300",
              "focus:bg-gray-700/50 focus:text-gray-300",
              "data-[state=checked]:bg-gray-700/30 data-[state=checked]:text-gray-300",
              "transition-colors duration-150"
            )}
          >
            {placeholder}
          </SelectItem>
        )}

        {normalizedOptions.map((option) => (
          <SelectItem
            key={option.value}
            value={option.value}
            className={cn(
              "cursor-pointer rounded-md px-3 py-2 text-sm text-foreground",
              "hover: background: rgba(168, 85, 247, 0.05)",
              "focus:bg-background focus:text-foreground",
              "data-[state=checked]:bg-blue-500/20 data-[state=checked]:text-blue-400",
              "transition-colors duration-150"
            )}
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default FilterSelect;
