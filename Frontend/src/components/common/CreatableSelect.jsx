import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/utils";

const CreatableSelect = ({
  value,
  onChange,
  options = [],
  placeholder = "Type or select...",
  disabled = false,
  error = false,
  className,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  const normalizedOptions = options.map((opt) =>
    typeof opt === "string" ? { value: opt, label: opt } : opt
  );

  const filtered = normalizedOptions.filter((opt) =>
    opt.label.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    onChange(val);
    if (!open) setOpen(true);
  };

  const handleSelect = (opt) => {
    onChange(opt.value);
    setQuery("");
    setOpen(false);
    inputRef.current?.blur();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      setOpen(false);
    }
    if (e.key === "Escape") {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  return (
    <div ref={wrapperRef} className="relative">
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={handleInputChange}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        className={cn(
          "w-full px-3 py-2 rounded-md",
          "bg-background border text-foreground",
          "placeholder:text-foreground/50",
          "focus:outline-none focus:ring-2 focus:ring-cyan-500",
          "disabled:opacity-50 disabled:cursor-not-allowed",
          "transition-all duration-200",
          error ? "border-red-500" : "border-gray-700",
          className
        )}
      />

      {open && filtered.length > 0 && (
        <div
          className={cn(
            "absolute z-50 mt-1 w-full rounded-md",
            "border border-gray-700 bg-background",
            "shadow-xl shadow-black/30",
            "max-h-[200px] overflow-y-auto",
            "animate-in fade-in-0 zoom-in-95 slide-in-from-top-2"
          )}
        >
          {filtered.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => handleSelect(opt)}
              className={cn(
                "w-full text-left px-3 py-2 text-sm text-foreground",
                "hover:bg-gray-700/50 transition-colors duration-150 cursor-pointer",
                value === opt.value && "bg-blue-500/20 text-blue-400"
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default CreatableSelect;
