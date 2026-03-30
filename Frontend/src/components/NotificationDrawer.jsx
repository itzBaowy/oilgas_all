import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerOverlay,
  DrawerTitle,
} from "@/components/ui/drawer";
import { useInfiniteObserver } from "@/hooks/SystemHooks/useInfiniteObserver";
import { useNotificationInfiniteQuery } from "@/hooks/SystemHooks/useNotificationInfiniteScroll";
import { useNotificationStore } from "@/store/NotificationStore";
import { CheckCheck, Send } from "lucide-react";
import { useRef, useState } from "react";
import NotificationCard from "./common/NotificationCard";
import { useMarkAllAsRead } from "@/hooks/SystemHooks/useMarkAllAsRead";
import { RadioGroupNotification } from "./common/RatioGroup";
import { useUserStore } from "@/store/UserStore";

export function NotificationDrawer({ children, open, onClose, unRead }) {
  const containerRef = useRef(null);
  const user = useUserStore.getState().user || [];
  const [status, setStatus] = useState("All");
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useNotificationInfiniteQuery(user.id);
  const { mutate: markAllAsRead } = useMarkAllAsRead();
  const setOpenSendMessage = useNotificationStore((s) => s.setOpenSendMessage);
  const setOpenNotifications = useNotificationStore(
    (s) => s.setOpenNotifications,
  );

  const loaderRef = useInfiniteObserver(
    fetchNextPage,
    hasNextPage,
    containerRef,
  );

  const apiData = data?.pages.flatMap((p) => p.items) ?? [];

  const realtimeQueue = useNotificationStore((s) => s.realtimeQueue);

  const filterData = () => {
    const uniqueMap = new Map();

    realtimeQueue.forEach((item) => uniqueMap.set(item.id, item));

    apiData.forEach((item) => uniqueMap.set(item.id, item));

    const dataArr = Array.from(uniqueMap.values());

    if (status === "Unread") return dataArr.filter((item) => !item.isRead);
    if (status === "Read") return dataArr.filter((item) => item.isRead);

    return dataArr;
  };

  const handleMarkAllAsRead = () => {
    markAllAsRead();
  };

  return (
    <>
      <Drawer
        open={open}
        onOpenChange={(isOpen) => !isOpen && onClose()}
        direction="right"
      >
        {children}
        <DrawerOverlay className="fixed inset-0 z-100 bg-black/1 backdrop-blur-sm" />

        <DrawerContent className="z-120 h-full w-90 max-w-[90vw] ml-auto flex flex-col">
          <DrawerHeader className="flex items-center justify-between">
            <DrawerTitle>Notifications</DrawerTitle>
            {user.permissions.includes("ALL") && (
              <Button
                variant="ghost"
                className="bg-none hover:text-orange-300 hover:cursor-pointer"
                title="Send Notification"
                onClick={() => {
                  setOpenSendMessage(true);
                  setOpenNotifications(false);
                }}
              >
                <Send size={20} />
              </Button>
            )}

            {unRead > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="gap-1 text-xs"
                onClick={(e) => {
                  e.preventDefault();
                  handleMarkAllAsRead();
                }}
              >
                <CheckCheck className="h-4 w-4" />
                Mark all as read
              </Button>
            )}
          </DrawerHeader>

          <RadioGroupNotification setStatus={setStatus} status={status} />

          <div
            ref={containerRef}
            className="no-scrollbar flex-1 overflow-y-auto px-2 py-2 border-2"
          >
            {filterData().map((item) => (
              <NotificationCard key={item.id} item={item} />
            ))}

            <div ref={loaderRef} className="h-6 w-full" />

            {hasNextPage && (
              <div
                ref={loaderRef}
                className="h-5 font-extralight w-full flex items-center justify-center"
              >
                {isFetchingNextPage ? "Loading more..." : ""}
              </div>
            )}

            {!hasNextPage && apiData.length > 0 && (
              <div className="py-3 text-center text-xs text-muted-foreground">
                No more notifications
              </div>
            )}
          </div>

          <DrawerFooter className="border-t"></DrawerFooter>
        </DrawerContent>
      </Drawer>
    </>
  );
}
