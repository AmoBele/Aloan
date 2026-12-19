export const API_BASE =
  window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:5000/api/loans'
    : 'https://aloan-jm0f.onrender.com/api/loans';

const TOKEN_KEY = 'aloan_admin_token';

export function getAdminToken() {
  return sessionStorage.getItem(TOKEN_KEY) || '';
}

export function setAdminToken(token) {
  localStorage.removeItem('aloan_admin_auth');
  sessionStorage.setItem(TOKEN_KEY, token);
}

export function clearAdminToken() {
  localStorage.removeItem('aloan_admin_auth');
  sessionStorage.removeItem(TOKEN_KEY);
}

export async function adminFetch(path, options = {}) {
  const token = getAdminToken();
  const headers = {
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });
  if (response.status === 401) {
    clearAdminToken();
    throw new Error('UNAUTHORIZED');
  }
  return response;
}
