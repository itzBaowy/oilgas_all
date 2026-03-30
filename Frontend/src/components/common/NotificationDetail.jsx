import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useNotificationStore } from "@/store/NotificationStore";
import { formatDateTime } from "@/utils/FormatDate";

export function NotificationDetail({ open, close }) {
  const selectedNotification = useNotificationStore(
    (s) => s.selectedNotification,
  );
  return (
    <Dialog open={open} onOpenChange={(open) => !open && close()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{selectedNotification.title}</DialogTitle>
        </DialogHeader>
        <DialogDescription>{selectedNotification.message}</DialogDescription>
        <DialogFooter className="flex sm:justify-between items-center">
          <DialogDescription>
            {formatDateTime(selectedNotification.time)}
          </DialogDescription>
          <DialogClose asChild>
            <Button variant="outline">Close</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
