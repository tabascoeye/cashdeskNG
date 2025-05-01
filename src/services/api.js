import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Users API
export const userAPI = {
  getAll: () => api.get('/users'),
  getById: (id) => api.get(`/users/${id}`),
  create: (userData) => api.post('/users', userData),
  update: (id, userData) => api.put(`/users/${id}`, userData),
  delete: (id) => api.delete(`/users/${id}`),
  updateCredit: (id, data) => api.post(`/users/${id}/credit`, data),
  getTransactions: (id) => api.get(`/users/${id}/transactions`),
};

// Products API
export const productAPI = {
  getAll: () => api.get('/products'),
  getById: (id) => api.get(`/products/${id}`),
  getByEan: (ean) => api.get(`/products/ean/${ean}`),
  create: (productData) => api.post('/products', productData),
  update: (id, productData) => api.put(`/products/${id}`, productData),
  delete: (id) => api.delete(`/products/${id}`),
  getTransactions: (id) => api.get(`/products/${id}/transactions`),
};

// Transactions API
export const transactionAPI = {
  getAll: () => api.get('/transactions'),
  getByType: (type) => api.get(`/transactions/type/${type}`),
  getByDateRange: (startDate, endDate) => 
    api.get(`/transactions/date-range?startDate=${startDate}&endDate=${endDate}`),
  create: (transactionData) => api.post('/transactions', transactionData),
};

// Settings API
export const settingsAPI = {
  getAll: () => api.get('/settings'),
  get: (key) => api.get(`/settings/${key}`),
  update: (key, value) => api.put(`/settings/${key}`, { value }),
};

export default {
  user: userAPI,
  product: productAPI,
  transaction: transactionAPI,
  settings: settingsAPI,
};
