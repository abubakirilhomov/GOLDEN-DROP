import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi } from '../api/auth.api';
import { DEFAULT_AVATAR } from '../utils/constants';

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: {
        id: 'usr_default',
        username: 'CS2_Player',
        email: 'player@cs2cases.io',
        avatar: DEFAULT_AVATAR,
        balance: 15450,
      },
      token: 'mock-jwt-token-sample',
      isAuthenticated: true,
      isLoading: false,

      login: async (credentials, maybeToken) => {
        // Direct invocation with user object and token (legacy/manual mock support)
        if (typeof credentials === 'object' && credentials !== null && (maybeToken || credentials.id)) {
          const user = credentials;
          const token = maybeToken || 'mock-jwt-token';
          localStorage.setItem('token', token);
          set({ user, token, isAuthenticated: true, isLoading: false });
          return { success: true, user };
        }

        // Standard auth flow with credentials { email, password }
        set({ isLoading: true });
        try {
          const res = await authApi.login(credentials);
          const { user, token } = res.data;
          localStorage.setItem('token', token);
          set({ user, token, isAuthenticated: true, isLoading: false });
          return { success: true, user };
        } catch (error) {
          set({ isLoading: false });
          return {
            success: false,
            error: error.response?.data?.message || 'Ошибка входа в систему',
          };
        }
      },

      register: async (userData) => {
        set({ isLoading: true });
        try {
          const res = await authApi.register(userData);
          const { user, token } = res.data;
          localStorage.setItem('token', token);
          set({ user, token, isAuthenticated: true, isLoading: false });
          return { success: true, user };
        } catch (error) {
          set({ isLoading: false });
          return {
            success: false,
            error: error.response?.data?.message || 'Ошибка регистрации',
          };
        }
      },

      logout: () => {
        localStorage.removeItem('token');
        set({ user: null, token: null, isAuthenticated: false, isLoading: false });
      },

      updateBalance: (newBalance) =>
        set((state) => ({
          user: state.user ? { ...state.user, balance: newBalance } : null,
        })),

      fetchUser: async () => {
        try {
          const { data } = await authApi.getMe();
          if (data?.user) {
            set({ user: data.user });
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
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useAuthStore;
