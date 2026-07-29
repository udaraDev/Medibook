import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const raw = localStorage.getItem('medibook_auth');
    if (raw) {
      try {
        const { token } = JSON.parse(raw);
        if (token) config.headers.Authorization = `Bearer ${token}`;
      } catch (e) {
        // ignore JSON parse error
      }
    }
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    // Expired/invalid token anywhere -> back to login (except the login/register calls)
    if (typeof window !== 'undefined' && err.response?.status === 401 && !err.config.url?.includes('/auth/')) {
      localStorage.removeItem('medibook_auth');
      window.location.href = '/';
    }
    return Promise.reject(err);
  }
);

export const errMsg = (e: any) => e.response?.data?.error || 'Something went wrong. Please try again.';
export default api;
