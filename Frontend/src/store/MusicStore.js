import { create } from "zustand";

const STORAGE_KEY = "bgMusic_muted";

/**
 * MusicStore — Zustand store cho background music state.
 * Dùng chung giữa ProfileDropdown (toggle) và App.jsx (audio player).
 */
export const useMusicStore = create((set, get) => ({
  // Default OFF on first visit if no saved preference exists yet.
  isMuted: localStorage.getItem(STORAGE_KEY) !== "false",

  toggleMute: () => {
    const next = !get().isMuted;
    localStorage.setItem(STORAGE_KEY, String(next));
    set({ isMuted: next });
  },

  setMuted: (value) => {
    localStorage.setItem(STORAGE_KEY, String(value));
    set({ isMuted: value });
  },
}));
