import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export function RadioGroupNotification({ status, setStatus }) {
  return (
    <RadioGroup
      value={
        status === "All"
          ? "default"
          : status === "Unread"
            ? "comfortable"
            : "compact"
      }
      className="w-fit flex p-1 border-0 ml-3 mb-2.5"
    >
      <div className="flex items-center gap-1">
        <RadioGroupItem
          value="default"
          id="r1"
          className="cursor-pointer"
          onClick={() => setStatus("All")}
        />
        <Label htmlFor="r1" className="text-[10px]">
          All
        </Label>
      </div>
      <div className="flex items-center gap-1">
        <RadioGroupItem
          value="comfortable"
          id="r2"
          className="cursor-pointer"
          onClick={() => setStatus("Unread")}
        />
        <Label htmlFor="r2" className="text-[10px]">
          Unread
        </Label>
      </div>
      <div className="flex items-center gap-1">
        <RadioGroupItem
          value="compact"
          id="r3"
          className="cursor-pointer"
          onClick={() => setStatus("Read")}
        />
        <Label htmlFor="r3" className="text-[10px]">
          Read
        </Label>
      </div>
    </RadioGroup>
  );
}
