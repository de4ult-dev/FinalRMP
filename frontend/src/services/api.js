const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

let accessToken = localStorage.getItem('accessToken') || null;
let refreshToken = localStorage.getItem('refreshToken') || null;
let onAuthError = null;

export function setTokens(access, refresh) {
  accessToken = access;
  refreshToken = refresh;
  if (access) localStorage.setItem('accessToken', access);
  else localStorage.removeItem('accessToken');
  if (refresh) localStorage.setItem('refreshToken', refresh);
  else localStorage.removeItem('refreshToken');
}

export function getAccessToken() { return accessToken; }

export function clearTokens() {
  accessToken = null;
  refreshToken = null;
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
}

export function setAuthErrorHandler(fn) { onAuthError = fn; }

async function request(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const headers = { ...options.headers };

  if (accessToken && !headers.Authorization) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  if (!(options.body instanceof FormData) && !(options.body instanceof ArrayBuffer)) {
    if (!headers['Content-Type'] && options.body) {
      headers['Content-Type'] = 'application/json';
    }
  }

  let res = await fetch(url, { ...options, headers });

  if (res.status === 401 && refreshToken && !options._retried) {
    const refreshRes = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (refreshRes.ok) {
      const data = await refreshRes.json();
      const newAccess = data.accessToken || data.token;
      if (newAccess) {
        setTokens(newAccess, data.refreshToken || refreshToken);
        headers.Authorization = `Bearer ${newAccess}`;
        res = await fetch(url, { ...options, headers, _retried: true });
      }
    }
    if (res.status === 401) {
      clearTokens();
      if (onAuthError) onAuthError();
      throw new Error('Session expired');
    }
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    const error = new Error(err.message || 'Request failed');
    error.status = res.status;
    error.code = err.code;
    error.data = err;
    throw error;
  }

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) return res.json();
  if (contentType.includes('application/pdf') || contentType.includes('spreadsheet') || contentType.includes('octet-stream')) {
    return res.blob();
  }
  return res.text();
}

const api = {
  get: (path, params) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request(`${path}${qs}`);
  },
  post: (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) }),
  put: (path, body) => request(path, { method: 'PUT', body: JSON.stringify(body) }),
  patch: (path, body) => request(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (path) => request(path, { method: 'DELETE' }),
  upload: (path, file, method = 'POST') => request(path, { method, body: file, headers: { 'Content-Type': file.type } }),
  download: (path, params) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : '';
    return request(`${path}${qs}`);
  },
};

export default api;
