import React from "react";
import { cn } from "@/lib/utils";

const TONE_STYLES = {
  success: {
    wrapper: "bg-[rgba(16,185,129,0.08)] border-[rgba(16,185,129,0.2)]",
    title: "text-emerald-500",
  },
  warning: {
    wrapper: "bg-[rgba(245,158,11,0.08)] border-[rgba(245,158,11,0.2)]",
    title: "text-amber-500",
  },
};

const TransactionSummary = ({ title, icon, tone = "warning", items = [] }) => {
  const styles = TONE_STYLES[tone] || TONE_STYLES.warning;

  return (
    <div className={cn("mt-2 rounded-xl border p-5", styles.wrapper)}>
      <div className="mb-3 flex items-center gap-2">
        {icon}
        <h4 className={cn("m-0 text-sm font-semibold", styles.title)}>{title}</h4>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col gap-1">
            <label className="text-xs uppercase tracking-[0.5px] text-[#9ca3af]">
              {item.label}
            </label>
            <span className={cn("text-sm font-medium text-[#e5e7eb]", item.valueClassName)}>
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TransactionSummary;
