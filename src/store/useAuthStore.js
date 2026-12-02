import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi } from '../api/auth.api';
import { useBalanceStore } from './useBalanceStore';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,

      login: async (credentials, maybeToken) => {
        // Direct invocation with user object and token
        if (typeof credentials === 'object' && credentials !== null && (maybeToken || credentials.id)) {
          const user = credentials;
          const token = maybeToken || 'mock-jwt-token';
          localStorage.setItem('token', token);
          if (typeof user.balance === 'number') {
            useBalanceStore.getState().setBalance(user.balance);
          }
          set({ user, token, isAuthenticated: true, isLoading: false });
          return { success: true, user };
        }

        // Standard auth flow with credentials { email, password }
        set({ isLoading: true });
        try {
          const res = await authApi.login(credentials);
          const { user, token, refreshToken } = res.data;
          localStorage.setItem('token', token);
          if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
          if (typeof user?.balance === 'number') {
            useBalanceStore.getState().setBalance(user.balance);
          }
          set({
            user,
            token,
            refreshToken: refreshToken || null,
            isAuthenticated: true,
            isLoading: false,
          });
          return { success: true, user };
        } catch (error) {
          set({ isLoading: false });
          return {
            success: false,
            error: error.response?.data?.message || error.message || 'Ошибка входа в систему',
          };
        }
      },

      register: async (userData) => {
        set({ isLoading: true });
        try {
          const res = await authApi.register(userData);
          const { user, token, refreshToken } = res.data;
          localStorage.setItem('token', token);
          if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
          if (typeof user?.balance === 'number') {
            useBalanceStore.getState().setBalance(user.balance);
          }
          set({
            user,
            token,
            refreshToken: refreshToken || null,
            isAuthenticated: true,
            isLoading: false,
          });
          return { success: true, user };
        } catch (error) {
          set({ isLoading: false });
          return {
            success: false,
            error: error.response?.data?.message || error.message || 'Ошибка регистрации',
          };
        }
      },

      logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        set({
          user: null,
          token: null,
          refreshToken: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },

      updateBalance: (newBalance) =>
        set((state) => ({
          user: state.user ? { ...state.user, balance: newBalance } : null,
        })),

      fetchUser: async () => {
        try {
          const { data } = await authApi.getMe();
          if (data?.user) {
            if (typeof data.user.balance === 'number') {
              useBalanceStore.getState().setBalance(data.user.balance);
            }
            set({ user: data.user, isAuthenticated: true });
          }
        } catch {
          get().logout();
        }
      },
    }),
    {
      name: 'cs2-auth-store',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useAuthStore;
