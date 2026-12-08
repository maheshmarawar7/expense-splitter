import axios from 'axios';

/**
 * api.js - Centralized Axios instance for all API calls.
 *
 * The Vite dev server proxies /api requests to http://localhost:8080
 * (Spring Boot backend), so we use relative URLs here.
 */

const API = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request interceptor: attach JWT token to every request.
 * The token is stored in localStorage after login.
 */
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Response interceptor: handle 401 Unauthorized (token expired or invalid).
 * Redirect to login and clear storage.
 */
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ==================== AUTH API ====================

export const authAPI = {
  register: (userData) => API.post('/auth/register', userData),
  login: (credentials) => API.post('/auth/login', credentials),
};

// ==================== GROUP API ====================

export const groupAPI = {
  create: (groupData) => API.post('/groups', groupData),
  join: (joinData) => API.post('/groups/join', joinData),
  getUserGroups: (userId) => API.get(`/groups/user/${userId}`),
  getMembers: (groupId) => API.get(`/groups/${groupId}/members`),
  getById: (groupId) => API.get(`/groups/${groupId}`),
};

// ==================== EXPENSE API ====================

export const expenseAPI = {
  add: (expenseData) => API.post('/expenses', expenseData),
  getByGroup: (groupId) => API.get(`/expenses/group/${groupId}`),
  getById: (expenseId) => API.get(`/expenses/${expenseId}`),
  getSplits: (expenseId) => API.get(`/expenses/${expenseId}/splits`),
  update: (expenseId, expenseData) => API.put(`/expenses/${expenseId}`, expenseData),
  delete: (expenseId) => API.delete(`/expenses/${expenseId}`),
};

// ==================== BALANCE API ====================

export const balanceAPI = {
  getUserBalance: (userId, groupId) =>
    API.get(`/balances/user/${userId}/group/${groupId}`),
  getSettlementSuggestions: (groupId) =>
    API.get(`/balances/settlement/${groupId}`),
  getTotalExpenses: (groupId) => API.get(`/balances/total/${groupId}`),
};
