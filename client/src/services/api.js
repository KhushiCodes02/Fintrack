import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

const extractData = (res) => {
  if (res.data?.data !== undefined) return res.data.data;
  return res.data;
};

// Auth
export const authAPI = {
  register: (data) => API.post('/auth/register', data).then(extractData),
  login: (data) => API.post('/auth/login', data).then(extractData),
  googleAuth: (data) => API.post('/auth/google', data).then(extractData),
  getMe: () => API.get('/auth/me').then(extractData),
  updateProfile: (data) => API.put('/auth/profile', data).then(extractData),
  changePassword: (data) => API.put('/auth/change-password', data).then(extractData),
  forgotPassword: (email) => API.post('/auth/forgot-password', { email }).then(extractData),
  resetPassword: (token, password) => API.put(`/auth/reset-password/${token}`, { password }).then(extractData),
  deleteAccount: () => API.delete('/auth/delete').then(extractData),
};

// Transactions
export const transactionAPI = {
  getAll: (params) => API.get('/transactions', { params }).then(extractData),
  getById: (id) => API.get(`/transactions/${id}`).then(extractData),
  create: (data) => API.post('/transactions', data).then(extractData),
  update: (id, data) => API.put(`/transactions/${id}`, data).then(extractData),
  delete: (id) => API.delete(`/transactions/${id}`).then(extractData),
  getSummary: (params) => API.get('/transactions/summary', { params }).then(extractData),
  getMonthly: (params) => API.get('/transactions/monthly', { params }).then(extractData),
};

// Budgets
export const budgetAPI = {
  getAll: (params) => API.get('/budgets', { params }).then(extractData),
  create: (data) => API.post('/budgets', data).then(extractData),
  update: (id, data) => API.put(`/budgets/${id}`, data).then(extractData),
  delete: (id) => API.delete(`/budgets/${id}`).then(extractData),
};

// Analytics
export const analyticsAPI = {
  getMonthlySummary: (params) => API.get('/analytics/monthly-summary', { params }).then(extractData),
  getCategoryBreakdown: (params) => API.get('/analytics/category-breakdown', { params }).then(extractData),
  getYearlyTrends: (params) => API.get('/analytics/yearly-trends', { params }).then(extractData),
  getIncomeVsExpense: (params) => API.get('/analytics/income-vs-expense', { params }).then(extractData),
  getTopCategories: (params) => API.get('/analytics/top-categories', { params }).then(extractData),
  getSavings: (params) => API.get('/analytics/savings', { params }).then(extractData),
};

// AI
export const aiAPI = {
  getInsights: (params) => API.get('/ai/insights', { params }).then(extractData),
  generateInsights: () => API.post('/ai/insights/generate').then(extractData),
  getHealthScore: () => API.get('/ai/health-score').then(extractData),
  chat: (message) => API.post('/ai/chat', { message }).then(extractData),
  predict: () => API.get('/ai/predict').then(extractData),
};

// Reports
export const reportAPI = {
  getMonthly: (params) => API.get('/reports/monthly', { params }).then(extractData),
  exportCSV: (params) => API.get('/reports/csv', { params, responseType: 'blob' }),
  exportPDF: (params) => API.get('/reports/pdf', { params, responseType: 'blob' }),
};

// Notifications
export const notificationAPI = {
  getAll: (params) => API.get('/notifications', { params }).then(extractData),
  getUnreadCount: () => API.get('/notifications/unread-count').then(extractData),
  markRead: (id) => API.put(`/notifications/${id}/read`).then(extractData),
  markAllRead: () => API.put('/notifications/read-all').then(extractData),
  archive: (id) => API.put(`/notifications/${id}/archive`).then(extractData),
  delete: (id) => API.delete(`/notifications/${id}`).then(extractData),
};

// Goals
export const goalAPI = {
  getAll: (params) => API.get('/goals', { params }).then(extractData),
  create: (data) => API.post('/goals', data).then(extractData),
  update: (id, data) => API.put(`/goals/${id}`, data).then(extractData),
  addProgress: (id, amount) => API.put(`/goals/${id}/progress`, { amount }).then(extractData),
  delete: (id) => API.delete(`/goals/${id}`).then(extractData),
};

// Recurring Transactions
export const recurringAPI = {
  getAll: (params) => API.get('/recurring', { params }).then(extractData),
  create: (data) => API.post('/recurring', data).then(extractData),
  update: (id, data) => API.put(`/recurring/${id}`, data).then(extractData),
  delete: (id) => API.delete(`/recurring/${id}`).then(extractData),
};

export default API;
