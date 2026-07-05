import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const raw = localStorage.getItem('medibook_auth');
  if (raw) {
    const { token } = JSON.parse(raw);
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    // Expired/invalid token anywhere -> back to login (except the login call
    // itself, whose 401 the form handles).
    if (err.response?.status === 401 && !err.config.url.includes('/auth/')) {
      localStorage.removeItem('medibook_auth');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const errMsg = (e) => e.response?.data?.error || 'Something went wrong. Please try again.';
export default api;
