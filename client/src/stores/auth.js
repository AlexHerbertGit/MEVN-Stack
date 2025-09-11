import { defineStore } from 'pinia';
import { http } from '../lib/http';

export const useAuthStore = defineStore('auth', {
  state: () => ({ user: null, loading: false, error: null }),
  getters: {
    isAuthed: (s) => !!s.user,
    tokenBalance: (s) => s.user?.tokenBalance ?? 0,
    role: (s) => s.user?.role ?? null,
  },
  actions: {
    async register(payload) {
      this.error = null; this.loading = true;
      try {
        const { data } = await http.post('/auth/register', payload);
        this.user = data; // API returns user object
      } catch (e) { this.error = e.response?.data?.error || 'Register failed'; }
      finally { this.loading = false; }
    },
    async login(payload) {
      this.error = null; this.loading = true;
      try {
        const { data } = await http.post('/auth/login', payload);
        this.user = data;
      } catch (e) { this.error = e.response?.data?.error || 'Login failed'; }
      finally { this.loading = false; }
    },
    async fetchMe() {
      try {
        const { data } = await http.get('/auth/me');
        this.user = data;
      } catch { this.user = null; }
    },
    async logout() {
      try { await http.post('/auth/logout'); } catch {}
      this.user = null;
    },
  }
});