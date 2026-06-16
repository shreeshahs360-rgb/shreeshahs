import axios from 'axios';

const BASE = process.env.REACT_APP_API || '/api';

const api = axios.create({ baseURL: BASE });

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('ubads_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ubads_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  login: (username, password) => api.post('/auth/login', { username, password }),
  logout: () => api.post('/auth/logout'),
};

export const dashboardAPI = {
  summary: () => api.get('/dashboard/summary'),
  config:  () => api.get('/dashboard/config'),
  updateConfig: (data) => api.put('/dashboard/config', data),
  audit:   (params) => api.get('/dashboard/audit', { params }),
  models:  () => api.get('/dashboard/models'),
};

export const usersAPI = {
  list:       (params) => api.get('/users', { params }),
  get:        (id)     => api.get(`/users/${id}`),
  block:      (id)     => api.post(`/users/${id}/block`),
  setStatus:  (id, status) => api.patch(`/users/${id}/status`, { status }),
};

export const anomaliesAPI = {
  list:   (params) => api.get('/anomalies', { params }),
  stats:  () => api.get('/anomalies/stats'),
  get:    (id) => api.get(`/anomalies/${id}`),
  update: (id, data) => api.patch(`/anomalies/${id}/status`, data),
  detect: (data) => api.post('/anomalies/detect', data),
};

export default api;
