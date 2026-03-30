import React from "react";
import { Button } from "../ui/button";
import { CheckCheck, Info, Trash2 } from "lucide-react";
import { useDeleteNotification } from "@/hooks/SystemHooks/useDeleteNotification";
import { useMarkAsRead } from "@/hooks/SystemHooks/useMarkAsRead";
import { toast } from "sonner";
import { SpinnerCustom } from "./Spinner.Shadcn";
import { useNotificationStore } from "@/store/NotificationStore";
import { GetColorOfTypeOfNotification } from "@/utils/TypeNotification";

export default function NotificationCard({ item }) {
  const { mutate: deleteNotification, isPending: isDeleting } =
    useDeleteNotification();
  const { mutate: markAsRead } = useMarkAsRead();
  const removeNotification = useNotificationStore((s) => s.removeNotification);
  const markReadLocal = useNotificationStore((s) => s.markRead);
  const setOpenDialog = useNotificationStore(
    (s) => s.setOpenNotificationDialog,
  );
  const setOpenNotifications = useNotificationStore(
    (s) => s.setOpenNotifications,
  );
  const setSelectedNotification = useNotificationStore(
    (s) => s.setSelectedNotification,
  );

  const unread = !item.isRead;

  const handleDeleteNotification = (notificationId) => {
    if (!notificationId) {
      toast.error("Something went wrong");
    }

    deleteNotification(notificationId, {
      onSuccess: () => {
        removeNotification(notificationId);
      },
    });
  };

  const handleMarkAsRead = (notificationId) => {
    if (!notificationId) {
      toast.error("Something went wrong");
    }
    markAsRead(notificationId, {
      onSuccess: () => {
        markReadLocal(notificationId);
      },
    });
  };

  const handleSelectItem = () => {
    setSelectedNotification(item);
  };

  return (
    <div
      key={item.id}
      className={`group relative mb-2 cursor-pointer rounded-lg border px-3 py-2 transition
                ${unread ? "bg-blue-100" : "bg-background"}
                `}
      // onClick={() => {
      //   if (item.link) {
      //     window.location.href = item.link;
      //   }
      // }}
    >
      {unread && (
        <span className="absolute left-2 top-3 h-2 w-2 rounded-full bg-blue-500" />
      )}

      <div className="pl-4">
        <div className="flex justify-between">
          <p className="text-sm font-medium">{item.title}</p>

          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 text-green-500"
            title="Information"
            onClick={(e) => {
              e.stopPropagation();
              setOpenDialog(true);
              setOpenNotifications(false);
              handleSelectItem();
            }}
          >
            <Info className="h-3 w-3" />
          </Button>
        </div>

        <p className="text-xs text-muted-foreground line-clamp-2">
          {item.message}
        </p>

        <div className="mt-2 flex items-center justify-between">
          <span
            className="text-[10px] text-muted-foreground"
            style={{ color: GetColorOfTypeOfNotification(item.type) }}
          >
            {item.type}
          </span>
          <div className="flex gap-1 opacity-0 transition group-hover:opacity-100">
            {unread && (
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                title="Mark as read"
                onClick={(e) => {
                  e.stopPropagation();
                  handleMarkAsRead(item.id);
                }}
              >
                <CheckCheck className="h-3 w-3" />
              </Button>
            )}

            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-destructive"
              title="Delete"
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteNotification(item.id);
              }}
            >
              {isDeleting ? <SpinnerCustom /> : <Trash2 className="h-3 w-3" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
