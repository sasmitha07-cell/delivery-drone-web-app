// ─── SkyKart API Client ──────────────────────────────────────────────────────
const API_BASE = '/api';

// ─── Token helpers ────────────────────────────────────────────────────────────
function getToken() { return localStorage.getItem('skykart_token'); }
function setToken(t) { localStorage.setItem('skykart_token', t); }
function clearToken() {
  ['skykart_token','skykart_user','is_logged_in','user_email','user_name'].forEach(k => localStorage.removeItem(k));
}
function getCurrentUser() {
  try { return JSON.parse(localStorage.getItem('skykart_user')); } catch { return null; }
}
function setCurrentUser(u) {
  localStorage.setItem('skykart_user', JSON.stringify(u));
  localStorage.setItem('is_logged_in', 'true');
  localStorage.setItem('user_email', u.email);
  localStorage.setItem('user_name', u.firstName);
}
function isLoggedIn() { return !!getToken() && !!getCurrentUser(); }

// ─── Core request ─────────────────────────────────────────────────────────────
async function request(path, init = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = 'Bearer ' + token;
  const res = await fetch(API_BASE + path, { ...init, headers: { ...headers, ...(init.headers || {}) } });
  if (res.status === 401) clearToken();
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message || data?.errors?.[0]?.msg || res.statusText);
  return data;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────
async function apiRegister(payload) {
  const data = await request('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
  setToken(data.token); setCurrentUser(data.user); return data;
}
async function apiLogin(payload) {
  const data = await request('/auth/login', { method: 'POST', body: JSON.stringify(payload) });
  setToken(data.token); setCurrentUser(data.user); return data;
}
function apiLogout() { clearToken(); window.location.href = 'index.html'; }
async function apiGetProfile() { return request('/auth/me'); }
async function apiUpdateProfile(u) {
  const data = await request('/auth/me', { method: 'PUT', body: JSON.stringify(u) });
  setCurrentUser({ ...getCurrentUser(), ...data }); return data;
}
async function apiChangePassword(p) {
  return request('/auth/change-password', { method: 'PUT', body: JSON.stringify(p) });
}

// ─── Orders ───────────────────────────────────────────────────────────────────
async function apiPlaceOrder(order) {
  const ep = isLoggedIn() ? '/orders' : '/orders/guest';
  return request(ep, { method: 'POST', body: JSON.stringify(order) });
}
async function apiGetOrders() { return request('/orders'); }
async function apiGetOrder(id) { return request('/orders/' + encodeURIComponent(id)); }
async function apiCancelOrder(id) { return request('/orders/' + encodeURIComponent(id), { method: 'DELETE' }); }

// Legacy aliases
async function createGuestOrder(o) { return apiPlaceOrder(o); }
async function getOrder(id) { return apiGetOrder(id); }

// ─── Parcels ──────────────────────────────────────────────────────────────────
async function apiBookParcel(d) { return request('/parcels', { method: 'POST', body: JSON.stringify(d) }); }
async function apiTrackParcel(id) { return request('/parcels/' + encodeURIComponent(id)); }
async function apiGetMyParcels() { return request('/parcels'); }

// ─── Products ─────────────────────────────────────────────────────────────────
async function apiFetchProducts(params = {}) {
  const qs = new URLSearchParams(params).toString();
  return request('/products' + (qs ? '?' + qs : ''));
}
async function apiFetchProduct(id) { return request('/products/' + encodeURIComponent(id)); }
