import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Cart相关接口
export const cartApi = {
  getCart: () => api.get('/cart'),
  updateCart: (data: any) => api.put('/cart', data),
  deleteCart: () => api.delete('/cart'),
  addItem: (itemId: string) => api.post(`/cart/${itemId}`),
  removeItem: (itemId: string) => api.delete(`/cart/${itemId}`),
  updateItemQuantity: (itemId: string, quantity: number) => 
    api.get(`/cart/${itemId}`, { params: { quantity } }),
};

// Catalog相关接口
export const catalogApi = {
  getCategories: () => api.get('/viewCategory'),
  getProductsByCategory: (categoryId: string) => 
    api.get(`/viewCategory/${categoryId}`),
  getProductList: (categoryId: string) => 
    api.get(`/viewCategory/${categoryId}/viewProduct`),
  getItemsByProduct: (productId: string) => 
    api.get(`/viewProduct/${productId}`),
  getItemList: (productId: string) => 
    api.get(`/viewProduct/${productId}/viewItem`),
  getItem: (itemId: string) => 
    api.get(`/viewItem/${itemId}`),
  searchProducts: (keyword: string) => 
    api.get(`/search/${keyword}`),
}; 