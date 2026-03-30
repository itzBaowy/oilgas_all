import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";
import React from "react";

export function TooltipCommon({ children, text, side = "top", bgColor }) {
  const triggerNode = React.isValidElement(children) ? children : <span>{children}</span>;

  return (
    <TooltipProvider>
      <Tooltip delayDuration={0}>
        <TooltipTrigger asChild>
          {triggerNode}
        </TooltipTrigger>
        <TooltipContent
          className="m-7.5"
          side={side}
          style={{ backgroundColor: bgColor }}
        >
          <p>{text}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
