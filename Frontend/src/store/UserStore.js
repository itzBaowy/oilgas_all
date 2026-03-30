import { create } from "zustand";
import { persist } from "zustand/middleware";
import { authCookie } from "../utils/AuthCookie";

export const useUserStore = create(
  persist(
    (set) => ({
      user: null,
      setUser: (userData) =>
        set({
          user: {
            id: userData.id,
            email: userData.email,
            fullName: userData.fullName,
            phoneNumber: userData.phoneNumber,
            role: userData.role?.name,
            permissions: userData.role?.permissions || [],
            status: userData.status,
            avatarCloudId: userData.avatarCloudId,
            createdAt: userData.createdAt,
            updatedAt: userData.updatedAt,
            lastPasswordChangeAt: userData.lastPasswordChangeAt || null,
            lastLoginAt: userData.lastLoginAt || null,
          },
        }),

      updateUser: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        })),

      updateUserPassword: (lastPasswordChangeAt) =>
        set((state) => ({
          user: state.user ? { ...state.user, lastPasswordChangeAt } : null,
        })),

      clearUser: () => {
        set({ user: null });
        localStorage.clear();
        authCookie.clearAccessTokens();
        authCookie.clearRefreshToken();
      },
    }),
    {
      name: "user-storage",
    },
  ),
);

//get user
//const user = useUserStore.getState().user;
