import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserRole } from '../types/user';

/**
 * Interface cho thông tin user
 */
export interface AuthUser {
  id: number;
  email: string;
  fullName: string;
  phone?: string;
  role: UserRole;
  twoFactorEnabled: boolean;
  avatar?: string;
  avatarUrl?: string;
  theme?: 'light' | 'dark';
  language?: 'vi' | 'en';
}

/**
 * Interface cho auth state
 */
interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  setAuth: (token: string, user: AuthUser, refreshToken?: string | null) => void;
  updateUser: (partial: Partial<AuthUser>) => void;
  updateAccessToken: (token: string, refreshToken?: string | null) => void;
  logout: () => void;
  isAdmin: () => boolean;
}

/**
 * Auth store sử dụng Zustand
 * - Lưu token và user info
 * - Persist vào localStorage
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,

      setAuth: (token: string, user: AuthUser, refreshToken?: string | null) => {
        const normalizedUser: AuthUser = {
          ...user,
          avatarUrl: user.avatarUrl || user.avatar,
          avatar: user.avatar || user.avatarUrl,
        };
        set({
          token,
          refreshToken: refreshToken ?? null,
          user: normalizedUser,
          isAuthenticated: true,
        });
      },

      updateUser: (partial: Partial<AuthUser>) => {
        const current = get().user;
        if (!current) return;
        const avatarVal = partial.avatarUrl ?? partial.avatar ?? current.avatarUrl ?? current.avatar;
        set({
          user: {
            ...current,
            ...partial,
            avatarUrl: avatarVal,
            avatar: avatarVal,
          },
        });
      },

      updateAccessToken: (token: string, refreshToken?: string | null) => {
        set((state) => ({
          token,
          refreshToken: refreshToken === undefined ? state.refreshToken : refreshToken,
        }));
      },

      logout: () => {
        set({
          token: null,
          refreshToken: null,
          user: null,
          isAuthenticated: false,
        });
      },

      isAdmin: () => {
        const { user } = get();
        return user?.role === UserRole.ADMIN;
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);
