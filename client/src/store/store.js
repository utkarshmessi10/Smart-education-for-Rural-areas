import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  token: localStorage.getItem('token') || null,

  login: (user, token) => {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', token);
    set({ user, token });
  },

  logout: () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    set({ user: null, token: null });
  },
}));

export const useUIStore = create((set) => ({
  lowBandwidth: localStorage.getItem('lowBandwidth') === 'true',
  sidebarOpen: true,

  toggleLowBandwidth: () =>
    set((state) => {
      const newVal = !state.lowBandwidth;
      localStorage.setItem('lowBandwidth', newVal.toString());
      return { lowBandwidth: newVal };
    }),

  toggleSidebar: () =>
    set((state) => ({ sidebarOpen: !state.sidebarOpen })),
}));
