import axios from 'axios';

const BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');

let _accessToken = null;
let _onUnauthorized = null;
let _isRefreshing = false;
let _queue = [];

export function setAccessToken(token) { _accessToken = token; }
export function setOnUnauthorized(fn) { _onUnauthorized = fn; }

export const client = axios.create({ baseURL: BASE_URL, withCredentials: true });

client.interceptors.request.use((config) => {
  if (_accessToken) config.headers['Authorization'] = `Bearer ${_accessToken}`;
  return config;
});

client.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    const isAuthEndpoint =
      original?.url?.includes('/auth/login') ||
      original?.url?.includes('/auth/refresh') ||
      original?.url?.includes('/auth/register') ||
      original?.url?.includes('/auth/verify-email') ||
      original?.url?.includes('/auth/forgot-password') ||
      original?.url?.includes('/auth/reset-password');

    if (err.response?.status === 401 && !original._retry && !isAuthEndpoint) {
      if (_isRefreshing) {
        return new Promise((resolve, reject) =>
          _queue.push({ resolve, reject })
        ).then((token) => {
          original.headers['Authorization'] = `Bearer ${token}`;
          return client(original);
        });
      }
      original._retry = true;
      _isRefreshing = true;
      try {
        const { data } = await axios.post(`${BASE_URL}/auth/refresh`, {}, { withCredentials: true });
        const newToken = data.data.accessToken;
        setAccessToken(newToken);
        _queue.forEach((q) => q.resolve(newToken));
        _queue = [];
        original.headers['Authorization'] = `Bearer ${newToken}`;
        return client(original);
      } catch {
        _queue.forEach((q) => q.reject());
        _queue = [];
        setAccessToken(null);
        if (_onUnauthorized) _onUnauthorized();
        return Promise.reject(err);
      } finally {
        _isRefreshing = false;
      }
    }
    return Promise.reject(err);
  }
);

export function extractErrorMessage(err, fallback = 'An error occurred') {
  const data = err?.response?.data;
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    return data.errors.map((e) => e.message).join(' ');
  }
  return data?.message || err?.message || fallback;
}

export default client;
