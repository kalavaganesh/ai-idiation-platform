import axios from 'axios';

// Use CRA proxy by using relative baseURL
const api = axios.create({
  baseURL: '/api/v1'
});

// Attach token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
