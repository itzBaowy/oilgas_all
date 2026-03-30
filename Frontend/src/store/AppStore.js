import { create } from "zustand";

export const useAppStore = create((set) => ({
  appReady: false,
  setAppReady: (v) => set({ appReady: v }),
}));

export const useSocketStore = create((set) => ({
  disconnect: null,

  setDisconnect: (fn) => set({ disconnect: fn }),

  clearDisconnect: () => set({ disconnect: null }),
}));
