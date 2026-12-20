import { create } from 'zustand';
import api from '../api/axios';

const useStore = create((set) => ({
  user: null,
  isAuthReady: false,
  darkMode: localStorage.getItem('theme') ? localStorage.getItem('theme') === 'dark' : true,
  sakuraWind: localStorage.getItem('sakura') !== 'off',

  toggleTheme: () =>
    set((state) => {
      const next = !state.darkMode;
      localStorage.setItem('theme', next ? 'dark' : 'light');
      document.documentElement.classList.toggle('dark', next);
      return { darkMode: next };
    }),

  toggleSakura: () =>
    set((state) => {
      const next = !state.sakuraWind;
      localStorage.setItem('sakura', next ? 'on' : 'off');
      return { sakuraWind: next };
    }),

  initAuth: async () => {
    const isDark = localStorage.getItem('theme') ? localStorage.getItem('theme') === 'dark' : true;
    document.documentElement.classList.toggle('dark', isDark);
    try {
      const token = localStorage.getItem('accessToken');
      if (token) {
        const { data } = await api.get('/auth/me');
        set({ user: data, isAuthReady: true });
        return;
      }
      const { data } = await api.post('/auth/refresh');
      localStorage.setItem('accessToken', data.accessToken);
      set({ user: data.user, isAuthReady: true });
    } catch {
      localStorage.removeItem('accessToken');
      set({ user: null, isAuthReady: true });
    }
  },

  login: async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('accessToken', data.accessToken);
    set({ user: data.user });
  },

  register: async (name, email, password) => {
    const { data } = await api.post('/auth/register', { name, email, password });
    localStorage.setItem('accessToken', data.accessToken);
    set({ user: data.user });
  },

  updateUser: (user) => set({ user }),

  logout: async () => {
    await api.post('/auth/logout');
    localStorage.removeItem('accessToken');
    set({ user: null });
  },
}));

export default useStore;
