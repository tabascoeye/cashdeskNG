import axios from 'axios';

const trimTrailingSlash = (value) => value.replace(/\/+$/, '');

const getDefaultApiUrl = () => {
  if (process.env.REACT_APP_API_URL) {
    return trimTrailingSlash(process.env.REACT_APP_API_URL);
  }

  if (process.env.NODE_ENV === 'production') {
    return '/api';
  }

  const apiHost = process.env.REACT_APP_API_HOST;
  const apiPort = process.env.REACT_APP_API_PORT || '5001';
  const apiProtocol = process.env.REACT_APP_API_PROTOCOL || 'http:';

  if (apiHost) {
    return `${apiProtocol}//${apiHost}:${apiPort}/api`;
  }

  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `${window.location.protocol}//${window.location.hostname}:${apiPort}/api`;
  }

  return `${apiProtocol}//localhost:${apiPort}/api`;
};

const API_URL = getDefaultApiUrl();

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
