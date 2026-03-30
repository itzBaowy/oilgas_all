import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const TYPE_ARR = ["INFO", "SUCCESS", "WARNING", "ERROR", "SYSTEM"];

export function SelectTypeOfNotification({ setType }) {
  return (
    <Select onValueChange={(value) => setType(value)}>
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select notification type" />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Notification Types</SelectLabel>
          {TYPE_ARR.map((type, idx) => (
            <SelectItem key={idx} value={type}>
              {type}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
