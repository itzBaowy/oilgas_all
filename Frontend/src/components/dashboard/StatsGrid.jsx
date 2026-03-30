import React from "react";
import { cn } from "@/lib/utils";

const GRID_CLASS_MAP = {
  auto: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
  2: "grid-cols-1 md:grid-cols-2",
  3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
};

const GAP_CLASS_MAP = {
  sm: "gap-3",
  md: "gap-4",
  lg: "gap-6",
};

const StatsGrid = ({
  columns = "auto",
  gap = "md",
  className,
  children,
}) => {
  const gridClass = GRID_CLASS_MAP[columns] || GRID_CLASS_MAP.auto;
  const gapClass = GAP_CLASS_MAP[gap] || GAP_CLASS_MAP.md;

  return <div className={cn("grid", gridClass, gapClass, className)}>{children}</div>;
};

export default StatsGrid;
