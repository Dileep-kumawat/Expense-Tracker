import api from './axios';

// ─── Auth API ─────────────────────────────────────────────────────────────────
export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  refreshToken: (refreshToken) => api.post('/auth/refresh-token', { refreshToken }),
};

// ─── Transaction API ──────────────────────────────────────────────────────────
export const transactionApi = {
  getAll: (params) => api.get('/transactions', { params }),
  getOne: (id) => api.get(`/transactions/${id}`),
  create: (data) => api.post('/transactions', data),
  update: (id, data) => api.put(`/transactions/${id}`, data),
  remove: (id) => api.delete(`/transactions/${id}`),

  // Analytics
  getDashboard: () => api.get('/transactions/dashboard'),
  getMonthlySummary: (params) => api.get('/transactions/analytics/summary', { params }),
  getCategoryBreakdown: (params) => api.get('/transactions/analytics/breakdown', { params }),
  getMonthlyTrend: (params) => api.get('/transactions/analytics/trend', { params }),
  exportCSV: (params) => api.get('/transactions/export/csv', {
    params,
    responseType: 'blob',
  }),
};

// ─── Category API ─────────────────────────────────────────────────────────────
export const categoryApi = {
  getAll: (params) => api.get('/categories', { params }),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  remove: (id) => api.delete(`/categories/${id}`),
};

// ─── User API ─────────────────────────────────────────────────────────────────
export const userApi = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  changePassword: (data) => api.put('/users/change-password', data),
  deleteAccount: () => api.delete('/users/account'),
};
