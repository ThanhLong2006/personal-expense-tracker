import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark';

interface ThemeState {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  initTheme: () => void;
}

const applyDomTheme = (theme: ThemeMode) => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  root.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
};

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: (typeof window !== 'undefined' && (localStorage.getItem('theme') as ThemeMode)) || 'light',

  setTheme: (theme: ThemeMode) => {
    applyDomTheme(theme);
    set({ theme });
  },

  toggleTheme: () => {
    const next: ThemeMode = get().theme === 'dark' ? 'light' : 'dark';
    applyDomTheme(next);
    set({ theme: next });
  },

  initTheme: () => {
    const saved = (localStorage.getItem('theme') as ThemeMode) || 'light';
    const valid: ThemeMode = saved === 'dark' ? 'dark' : 'light';
    applyDomTheme(valid);
    set({ theme: valid });
  },
}));
