const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export function buildUrl(path) {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE}${normalized}`;
}

export function extractErrorMessage(data, fallback = 'Something went wrong') {
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (data.error) return data.error;
  if (data.detail) return data.detail;
  if (Array.isArray(data.non_field_errors) && data.non_field_errors[0]) {
    return data.non_field_errors[0];
  }
  const firstKey = Object.keys(data)[0];
  if (firstKey) {
    const val = data[firstKey];
    if (Array.isArray(val) && val[0]) return `${firstKey}: ${val[0]}`;
    if (typeof val === 'string') return val;
  }
  return fallback;
}

async function refreshAccessToken() {
  const refresh = localStorage.getItem('refresh');
  if (!refresh) return null;

  try {
    const res = await fetch(buildUrl('/api/auth/token/refresh/'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data.access) {
      localStorage.setItem('access', data.access);
      return data.access;
    }
  } catch {
    return null;
  }
  return null;
}

export async function apiRequest(path, options = {}) {
  const { auth = true, body, headers = {}, ...rest } = options;
  const reqHeaders = { ...headers };

  if (body !== undefined && !(body instanceof FormData)) {
    reqHeaders['Content-Type'] = reqHeaders['Content-Type'] || 'application/json';
  }

  if (auth) {
    const token = localStorage.getItem('access');
    if (token) {
      reqHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const makeFetch = (hdrs) =>
    fetch(buildUrl(path), {
      ...rest,
      headers: hdrs,
      body: body !== undefined && typeof body !== 'string' && !(body instanceof FormData)
        ? JSON.stringify(body)
        : body,
    });

  let res = await makeFetch(reqHeaders);

  if (res.status === 401 && auth) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      res = await makeFetch({ ...reqHeaders, Authorization: `Bearer ${newToken}` });
    } else {
      localStorage.removeItem('access');
      localStorage.removeItem('refresh');
      window.dispatchEvent(new Event('travelwise:unauthorized'));
    }
  }

  let data = null;
  const text = await res.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!res.ok) {
    throw new Error(extractErrorMessage(data, `Request failed (${res.status})`));
  }

  return data;
}
