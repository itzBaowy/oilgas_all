import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useSecurityStore = create(
  persist(
    (set) => ({
      security: null,

      setSecurity: (securityData) =>
        set({
          security: {
            lastPasswordChangeAt: securityData.lastPasswordChangeAt || null,
            lastLoginAt: securityData.lastLoginAt || null,
            recentLoginActivity: securityData.recentLoginActivity || [],
          },
        }),

      updateSecurityPassword: (lastPasswordChangeAt) =>
        set((state) => ({
          security: state.security
            ? { ...state.security, lastPasswordChangeAt }
            : null,
        })),

      updateRecentLoginActivity: (recentLoginActivity) =>
        set((state) => ({
          security: state.security
            ? {
                ...state.security,
                recentLoginActivity: recentLoginActivity || [],
                lastLoginAt: recentLoginActivity[0]?.loginAt || null,
              }
            : {
                lastPasswordChangeAt: null,
                recentLoginActivity: recentLoginActivity || [],
                lastLoginAt: recentLoginActivity[0]?.loginAt || null,
              },
        })),

      clearSecurity: () => {
        set({ security: null });
        localStorage.removeItem("security-storage");
      },
    }),
    {
      name: "security-storage",
    },
  ),
);

// Get security
// const security = useSecurityStore.getState().security;
