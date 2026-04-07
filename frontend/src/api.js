// ============================================================
//  frontend/src/api.js
//  Centralized API client — included via <script src="src/api.js">
//  in both index.html and admin.html
//
//  All website data flows:  Browser → /api/* → Node → MongoDB
//  Images flow:             Upload → POST /api/admin/products
//                           Serve  → GET /api/products/:id/image
// ============================================================

const API = (() => {
  const BASE = '';  // same-origin — served by Node on :5000

  // ── Token management ──
  const getToken = () => localStorage.getItem('abfc_token') || '';
  const setToken = (t) => localStorage.setItem('abfc_token', t);
  const clearToken = () => localStorage.removeItem('abfc_token');

  // ── Core fetch wrapper ──
  const req = async (method, url, body, isFormData = false) => {
    const headers = { Authorization: `Bearer ${getToken()}` };
    if (!isFormData) headers['Content-Type'] = 'application/json';

    const opts = { method, headers };
    if (body) opts.body = isFormData ? body : JSON.stringify(body);

    const res = await fetch(BASE + url, opts);
    const json = await res.json();
    if (!json.success) throw new Error(json.error || 'Request failed');
    return json.data;
  };

  return {
    // ── Auth ──────────────────────────────────────────────
    login: (username, password) =>
      req('POST', '/api/auth/login', { username, password }),

    logout: () => {
      req('POST', '/api/auth/logout').catch(() => {});
      clearToken();
    },

    changePassword: (current, next) =>
      req('POST', '/api/auth/change-password', {
        current_password: current, new_password: next,
      }),

    setToken,
    getToken,
    clearToken,
    isLoggedIn: () => !!getToken(),

    // ── Categories (Public) ───────────────────────────────
    getCategories: () => req('GET', '/api/categories'),

    // ── Categories (Admin) ────────────────────────────────
    adminGetCategories: () => req('GET', '/api/categories/admin'),
    adminAddCategory:   (data) => req('POST', '/api/categories/admin', data),
    adminUpdateCategory:(id, data) => req('PUT',  `/api/categories/admin/${id}`, data),
    adminDeleteCategory:(id) => req('DELETE', `/api/categories/admin/${id}`),

    // ── Products (Public) ─────────────────────────────────
    getProducts: (cat) =>
      req('GET', `/api/products${cat && cat !== 'all' ? `?cat=${cat}` : ''}`),

    getProductImageUrl: (id) => `/api/products/${id}/image`,

    // ── Products (Admin) ──────────────────────────────────
    adminGetProducts: (cat) =>
      req('GET', `/api/products/admin/all${cat && cat !== 'all' ? `?cat=${cat}` : ''}`),

    adminAddProduct: (formData) =>
      req('POST', '/api/products/admin', formData, true),

    adminUpdateProduct: (id, formData) =>
      req('PUT', `/api/products/admin/${id}`, formData, true),

    adminDeleteProduct: (id) =>
      req('DELETE', `/api/products/admin/${id}`),

    adminToggleProduct: (id) =>
      req('PUT', `/api/products/admin/${id}/toggle`),

    // ── Enquiries (Public) ────────────────────────────────
    submitEnquiry: (data) => req('POST', '/api/enquiry', data),

    // ── Enquiries (Admin) ─────────────────────────────────
    adminGetEnquiries: () => req('GET', '/api/enquiry/admin'),
    adminMarkSeen:     (id) => req('PUT', `/api/enquiry/admin/${id}/seen`),
    adminMarkAllSeen:  () => req('PUT', '/api/enquiry/admin/mark-all-seen'),
    adminDeleteEnquiry:(id) => req('DELETE', `/api/enquiry/admin/${id}`),
    adminClearEnquiries: () => req('DELETE', '/api/enquiry/admin/all'),
    adminGetStats:     () => req('GET', '/api/enquiry/admin/stats'),

    // ── Contact (Public) ──────────────────────────────────
    getContact: () => req('GET', '/api/contact'),

    // ── Contact (Admin) ───────────────────────────────────
    adminGetContact:    () => req('GET', '/api/contact/admin'),
    adminUpdateContact: (data) => req('PUT', '/api/contact/admin', data),
  };
})();
