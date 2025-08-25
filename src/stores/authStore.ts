import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User } from '@/types/user';
import { authAPI } from '@/services/api/authAPI';
import { STORAGE_KEYS } from '@/utils/constants';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

interface AuthActions {
  login: (identifier: string, password: string) => Promise<boolean>;
  register: (username: string, email: string, password: string, displayName: string) => Promise<boolean>;
  logout: () => void;
  clearError: () => void;
  updateUser: (userData: Partial<User>) => void;
  checkAuthStatus: () => void;
}

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (identifier: string, password: string) => {
        set({ isLoading: true, error: null });
        
        try {
          const response = await authAPI.login({ identifier, password });
          
          if (response.success && response.data) {
            const { access_token, refresh_token, user } = response.data;
            
            localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, access_token);
            localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refresh_token);
            
            set({ 
              user, 
              isAuthenticated: true, 
              isLoading: false,
              error: null 
            });
            
            return true;
          } else {
            set({ 
              error: response.error || '登錄失敗', 
              isLoading: false 
            });
            return false;
          }
        } catch (error: any) {
          const errorMessage = error.response?.data?.error || '網絡錯誤，請稍後再試';
          set({ 
            error: errorMessage, 
            isLoading: false 
          });
          return false;
        }
      },

      register: async (username: string, email: string, password: string, displayName: string) => {
        set({ isLoading: true, error: null });
        
        try {
          const response = await authAPI.register({
            username,
            email,
            password,
            display_name: displayName
          });
          
          if (response.success && response.data) {
            const { access_token, refresh_token, user } = response.data;
            
            localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, access_token);
            localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refresh_token);
            
            set({ 
              user, 
              isAuthenticated: true, 
              isLoading: false,
              error: null 
            });
            
            return true;
          } else {
            set({ 
              error: response.error || '註冊失敗', 
              isLoading: false 
            });
            return false;
          }
        } catch (error: any) {
          const errorMessage = error.response?.data?.error || '網絡錯誤，請稍後再試';
          set({ 
            error: errorMessage, 
            isLoading: false 
          });
          return false;
        }
      },

      logout: () => {
        localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
        localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
        
        authAPI.logout().catch(() => {
          // Ignore logout API errors
        });
        
        set({ 
          user: null, 
          isAuthenticated: false, 
          error: null 
        });
      },

      clearError: () => {
        set({ error: null });
      },

      updateUser: (userData: Partial<User>) => {
        const currentUser = get().user;
        if (currentUser) {
          set({ user: { ...currentUser, ...userData } });
        }
      },

      checkAuthStatus: () => {
        const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
        const user = get().user;
        
        if (token && user) {
          set({ isAuthenticated: true });
        } else {
          set({ isAuthenticated: false, user: null });
          localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
          localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
        }
      },
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({ 
        user: state.user,
        isAuthenticated: state.isAuthenticated 
      }),
    }
  )
);