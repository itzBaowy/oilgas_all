import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatName } from "@/utils/FormatName";
import { Camera } from "lucide-react";

const SIZE_CLASSES = {
  default: "h-10 w-10",
  sm: "h-8 w-8",
  lg: "h-20 w-20",
  xl: "h-32 w-32",
};

const ICON_SIZES = {
  default: "w-3 h-3",
  sm: "w-2.5 h-2.5",
  lg: "w-4 h-4",
  xl: "w-[18px] h-[18px]",
};

const CAMERA_CONTAINER_CLASSES = {
  default: "p-1 bottom-0 right-0",
  sm: "p-0.5 bottom-0 right-0",
  lg: "p-1 bottom-0 right-0",
  xl: "p-1.5 bottom-0.5 right-0.5",
};

export function AvatarName({ name, avatarCloudId, size = "default", onEdit, className }) {
  const isTemporaryUrl = avatarCloudId?.startsWith('blob:');
  const imageSrc = isTemporaryUrl 
    ? avatarCloudId 
    : `${import.meta.env.VITE_CLOUDINARY_BASE_URL}${avatarCloudId}`;

  return (
    <div className={`relative inline-block ${className || ''}`}>
      <Avatar className={SIZE_CLASSES[size]}>
        <AvatarImage src={imageSrc} alt={name} className="object-cover" />
        <AvatarFallback>{formatName(name)}</AvatarFallback>
      </Avatar>
      
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          className={`absolute rounded-full bg-gray-100 text-gray-800 border-2 border-white shadow-sm hover:bg-gray-200 transition-colors flex items-center justify-center ${
            CAMERA_CONTAINER_CLASSES[size] || "p-1 bottom-0 right-0"
          }`}
          title="Change profile photo"
        >
          <Camera className={ICON_SIZES[size] || "w-4 h-4"} />
        </button>
      )}
    </div>
  );
}
