const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');
export const TOKEN_KEY = 'kk_admin_token';

async function request(path, { method = 'GET', body, auth = false, signal } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) { const t = localStorage.getItem(TOKEN_KEY); if (t) headers.Authorization = `Bearer ${t}`; }
  let res;
  try {
    res = await fetch(`${BASE}${path}`, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined, signal });
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    throw new Error('Cannot reach the server. Check your connection and try again.');
  }
  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }
  if (!res.ok) {
    if (auth && res.status === 401) { localStorage.removeItem(TOKEN_KEY); window.dispatchEvent(new Event('kk:logout')); }
    const err = new Error((data && data.message) || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

const qs = (o = {}) => { const p = new URLSearchParams(); Object.entries(o).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') p.set(k, v); }); const s = p.toString(); return s ? `?${s}` : ''; };

export const api = {
  settings: () => request('/api/public/settings'),
  home: () => request('/api/public/home'),
  categories: () => request('/api/public/categories'),
  brands: () => request('/api/public/brands'),
  subscribe: (email) => request('/api/public/subscribe', { method: 'POST', body: { email } }),
  products: (params, signal) => request(`/api/public/products${qs(params)}`, { signal }),
  product: (slug) => request(`/api/public/products/${encodeURIComponent(slug)}`),
  related: (slug) => request(`/api/public/products/${encodeURIComponent(slug)}/related`),
  click: (slug) => request(`/api/public/products/${encodeURIComponent(slug)}/click`, { method: 'POST' }),
};
export const adminApi = {
  login: (b) => request('/api/auth/login', { method: 'POST', body: b }),
  me: () => request('/api/auth/me', { auth: true }),
  password: (b) => request('/api/auth/password', { method: 'PUT', body: b, auth: true }),
  stats: () => request('/api/admin/stats', { auth: true }),
  list: (res, params) => request(`/api/admin/${res}${qs(params)}`, { auth: true }),
  get: (res, id) => request(`/api/admin/${res}/${id}`, { auth: true }),
  create: (res, body) => request(`/api/admin/${res}`, { method: 'POST', body, auth: true }),
  update: (res, id, body) => request(`/api/admin/${res}/${id}`, { method: 'PUT', body, auth: true }),
  remove: (res, id) => request(`/api/admin/${res}/${id}`, { method: 'DELETE', auth: true }),
  toggle: (id) => request(`/api/admin/products/${id}/toggle`, { method: 'PATCH', auth: true }),
  bulkDelete: (ids) => request('/api/admin/products/bulk-delete', { method: 'POST', body: { ids }, auth: true }),
  subscribers: () => request('/api/admin/subscribers', { auth: true }),
  removeSubscriber: (id) => request(`/api/admin/subscribers/${id}`, { method: 'DELETE', auth: true }),
  settings: () => request('/api/admin/settings', { auth: true }),
  saveSettings: (b) => request('/api/admin/settings', { method: 'PUT', body: b, auth: true }),
};
