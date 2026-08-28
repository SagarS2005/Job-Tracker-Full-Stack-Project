import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useThemeStore = create(
  persist(
    (set, get) => ({
      theme: 'dark',   // 'dark' is default modern developer theme

      toggleTheme: () => {
        const next = get().theme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        set({ theme: next });
      },

      initTheme: () => {
        const saved = get().theme;
        document.documentElement.setAttribute('data-theme', saved);
      },
    }),
    { name: 'theme-storage' }
  )
);

export default useThemeStore;
