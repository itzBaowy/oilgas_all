import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

export function ConditionalPopover({
  open,
  setIsOpen,
  children,
  title,
  content,
}) {
  return (
    <Popover open={open} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="w-80" side={"right"}>
        <div className="grid gap-4">
          <h4 className="font-medium">{title}</h4>
          {content}
        </div>
      </PopoverContent>
    </Popover>
  );
}
