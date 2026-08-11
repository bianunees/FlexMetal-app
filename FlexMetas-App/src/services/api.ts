import axios from 'axios';
import type { Inspection, InspectionStatus, UserProfile, Stats, Notification } from '../types';

const api = axios.create({
  baseURL: 'http://localhost:3001/api',
  timeout: 15000,
});

// ── Auth token injection ─────────────────────────────────────────────────────
api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('fm-token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('fm-token');
      window.location.href = '/';
    }
    return Promise.reject(err);
  }
);

// ── Auth ─────────────────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    api.post<{ token: string; user: UserProfile }>('/auth/login', { email, password }).then(r => r.data),
  me: () =>
    api.get<UserProfile>('/auth/me').then(r => r.data),
};

// ── Inspections ──────────────────────────────────────────────────────────────
export interface InspectionFilters {
  status?: string; tipo?: string; search?: string;
  page?: number; limit?: number; sortBy?: string; sortDir?: string;
}

export const inspectionsApi = {
  list: (f?: InspectionFilters) =>
    api.get<{ data: Inspection[]; total: number; page: number; limit: number }>('/inspections', { params: f }).then(r => r.data),

  stats: () =>
    api.get<Stats>('/inspections/stats').then(r => r.data),

  get: (id: string) =>
    api.get<Inspection>(`/inspections/${id}`).then(r => r.data),

  create: (data: Partial<Inspection>) =>
    api.post<Inspection>('/inspections', data).then(r => r.data),

  update: (id: string, data: Partial<Inspection>) =>
    api.put<Inspection>(`/inspections/${id}`, data).then(r => r.data),

  updateStatus: (id: string, status: InspectionStatus, observacoes?: string) =>
    api.patch<Inspection>(`/inspections/${id}/status`, { status, observacoes }).then(r => r.data),

  gerarLaudo: (id: string) =>
    api.post<Inspection>(`/inspections/${id}/laudo`).then(r => r.data),

  downloadPDF: (id: string, numero: string) => {
    const token = localStorage.getItem('fm-token');
    const url = `http://localhost:3001/api/inspections/${id}/laudo/pdf`;
    const a = document.createElement('a');
    a.href = url;
    a.download = `laudo-${numero}.pdf`;
    // Use fetch to include auth header
    fetch(url, { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.blob())
      .then(blob => {
        const burl = URL.createObjectURL(blob);
        a.href = burl;
        a.click();
        URL.revokeObjectURL(burl);
      });
  },

  exportCSV: () => {
    const token = localStorage.getItem('fm-token');
    fetch('http://localhost:3001/api/inspections/export', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.blob())
      .then(blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'inspecoes.csv'; a.click();
        URL.revokeObjectURL(url);
      });
  },

  delete: (id: string) =>
    api.delete(`/inspections/${id}`),

  uploadDocuments: (id: string, files: File[]) => {
    const fd = new FormData();
    files.forEach(f => fd.append('files', f));
    return api.post(`/inspections/${id}/documents`, fd, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data);
  },
};

// ── Users ────────────────────────────────────────────────────────────────────
export const usersApi = {
  me: () => api.get<UserProfile>('/users/me').then(r => r.data),
  update: (data: Partial<UserProfile>) => api.put<UserProfile>('/users/me', data).then(r => r.data),
  changePassword: (currentPassword: string, newPassword: string) =>
    api.put('/users/me/password', { currentPassword, newPassword }).then(r => r.data),
  list: () => api.get<UserProfile[]>('/users').then(r => r.data),
};

// ── Notifications ────────────────────────────────────────────────────────────
export const notificationsApi = {
  list: () => api.get<{ data: Notification[]; unread: number }>('/notifications').then(r => r.data),
  markRead: (id: string) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
};

export default api;
