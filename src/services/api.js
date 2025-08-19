// src/services/api.js
import axios from 'axios';

const API_BASE = 'https://internship-portalbackend.onrender.com';
const API = axios.create({
  baseURL: `${API_BASE}/api`,
  // timeout: 10000,
});

// token keys
const ACCESS_KEY = 'access';
const REFRESH_KEY = 'refresh';

// helpers: prefer localStorage (persistent), fall back to sessionStorage
const getFromStorages = (key) => {
  try {
    const fromLocal = localStorage.getItem(key);
    if (fromLocal) return { value: fromLocal, storage: 'local' };
    const fromSession = sessionStorage.getItem(key);
    if (fromSession) return { value: fromSession, storage: 'session' };
  } catch (err) {
    // storage might be unavailable in some environments
    console.error('Storage read error', err);
  }
  return { value: null, storage: null };
};

const getAccess = () => getFromStorages(ACCESS_KEY).value;
const getRefresh = () => getFromStorages(REFRESH_KEY).value;

// Persist tokens to localStorage (we want persistence across browser restarts)
const setAccess = (token) => {
  try {
    if (token) localStorage.setItem(ACCESS_KEY, token);
  } catch (err) { console.error('setAccess error', err); }
};
const setRefresh = (token) => {
  try {
    if (token) localStorage.setItem(REFRESH_KEY, token);
  } catch (err) { console.error('setRefresh error', err); }
};

// Clear tokens from both storages (used on refresh failure / logout)
const clearAllTokens = () => {
  try {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  } catch (e) {}
  try {
    sessionStorage.removeItem(ACCESS_KEY);
    sessionStorage.removeItem(REFRESH_KEY);
  } catch (e) {}
};

// Attach Authorization header automatically (safer header checks)
API.interceptors.request.use((config) => {
  const token = getAccess();
  if (token) {
    const hasAuth =
      config.headers && (config.headers.Authorization || config.headers.authorization);
    if (!hasAuth) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
}, (error) => Promise.reject(error));

// Response interceptor with refresh-on-401 logic
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((p) => {
    if (error) p.reject(error);
    else p.resolve(token);
  });
  failedQueue = [];
};

API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    // Only try refresh on 401 (Unauthorized) and if we haven't retried this request
    if (status === 401 && originalRequest && !originalRequest._retry) {
      const refreshToken = getRefresh();
      if (!refreshToken) {
        // No refresh token — clear and reject
        clearAllTokens();
        return Promise.reject(error);
      }

      // If a refresh is already in-flight, queue this request
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((newToken) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return API(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // Use axios (not API) to avoid interceptor loop
        const resp = await axios.post(`${API_BASE}/api/token/refresh/`, { refresh: refreshToken });
        const newAccess = resp.data?.access;
        const newRefresh = resp.data?.refresh || null;

        if (!newAccess) throw new Error('No access token in refresh response');

        setAccess(newAccess);
        if (newRefresh) setRefresh(newRefresh);

        // update defaults and process queue
        API.defaults.headers.common.Authorization = `Bearer ${newAccess}`;
        processQueue(null, newAccess);

        // retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${newAccess}`;
        return API(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        clearAllTokens();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  },
);

export default API;
