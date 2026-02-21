import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

// API endpoints
export const irrigationAPI = {
  getSchedule: (params) => api.get('/irrigation/schedule', { params }),
  saveRecord: (data) => api.post('/irrigation/record', data),
  getHistory: (params) => api.get('/irrigation/history', { params }),
  getWaterUsageChart: (period) => api.get(`/irrigation/chart?period=${period}`),
};

export const cropsAPI = {
  getAll: () => api.get('/crops'),
  getById: (id) => api.get(`/crops/${id}`),
};

export const soilAPI = {
  getAll: () => api.get('/soil'),
  getById: (id) => api.get(`/soil/${id}`),
};

export const weatherAPI = {
  getCurrent: (location) => api.get(`/weather/current?location=${location}`),
  getForecast: (location) => api.get(`/weather/forecast?location=${location}`),
};

export const usersAPI = {
  register: (data) => api.post('/users/register', data),
  login: (data) => api.post('/users/login', data),
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
};

export default api;