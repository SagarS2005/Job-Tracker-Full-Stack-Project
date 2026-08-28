import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      role: null,        // 'student' | 'recruiter'
      isLoggedIn: false,

      setAuth: (user, role) => set({ user, role, isLoggedIn: true }),
      clearAuth: () => set({ user: null, role: null, isLoggedIn: false }),
      updateUser: (updates) =>
        set((state) => ({ user: { ...state.user, ...updates } })),
    }),
    { name: 'auth-storage' }
  )
);

export default useAuthStore;
