import axios from 'axios';

export const STATUSES = ['Available', 'In Use', 'Maintenance'];

export const session = {
  get: () => localStorage.getItem('token'),
  set: (token) => localStorage.setItem('token', token),
  clear: () => localStorage.removeItem('token'),
};

export const api = axios.create({ baseURL: '/api', timeout: 10000 });
api.interceptors.request.use((config) => {
  if (session.get()) config.headers.Authorization = `Bearer ${session.get()}`;
  return config;
});

export const errorMessage = (error) =>
  error.response?.data?.message || 'Cannot reach the server. Check that it is running.';
