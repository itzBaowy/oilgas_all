import { create } from "zustand";

export const useNotificationSignalStore = create((set) => ({
  refreshFlag: 0,
  triggerRefresh: () => {
    set((s) => ({ refreshFlag: s.refreshFlag + 1 }));
  },
  resetSignal: () => set({ refreshFlag: 0 }),
}));

export const useNotificationStore = create((set) => ({
  realtimeQueue: [],
  openNotificationStack: false,
  openDialog: false,
  selectedNotification: {
    id: null,
    title: null,
    message: null,
    type: null,
    time: null,
  },
  openSendMessage: false,

  addRealtimeNoti: (noti) =>
    set((s) => ({
      realtimeQueue: [noti, ...s.realtimeQueue],
    })),

  removeNotification: (id) =>
    set((state) => ({
      realtimeQueue: state.realtimeQueue.filter((n) => n.id !== id),
    })),

  clearAllRealTimeNoti: () => set({ realtimeQueue: [] }),

  markRead: (id) =>
    set((state) => ({
      realtimeQueue: state.realtimeQueue.filter((n) => n.id !== id),
    })),

  setOpenNotifications: (v) => set({ openNotificationStack: v }),
  setOpenNotificationDialog: (v) => set({ openDialog: v }),

  setSelectedNotification: (v) =>
    set({
      selectedNotification: {
        id: v.id,
        title: v.title,
        message: v.message,
        type: v.type,
        time: v.createdAt,
      },
    }),

  setOpenSendMessage: (v) => set({ openSendMessage: v }),
}));
