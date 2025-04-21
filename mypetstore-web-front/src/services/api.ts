import axios from 'axios';

// 修改为指向正确的后端服务器
const API_BASE_URL = 'http://localhost:8088';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// 请求拦截器，添加认证信息
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  // 获取当前用户名并添加到请求头中
  const user = localStorage.getItem('user');
  if (user) {
    try {
      const userData = JSON.parse(user);
      if (userData && userData.username) {
        config.headers['X-Username'] = userData.username;
      }
    } catch (e) {
      console.error('Failed to parse user data', e);
    }
  }
  
  return config;
});

// 响应拦截器，处理 CommonResponse 格式和错误
api.interceptors.response.use(
  (response) => {
    // 检查是否是 CommonResponse 格式
    if (response.data && (typeof response.data.status === 'number')) {
      const commonResponse = response.data;
      
      // 检查响应状态
      if (commonResponse.status === 0) { // 假设 0 是成功状态码
        // 如果有数据返回数据，否则返回空数组或空对象
        if (commonResponse.data !== undefined && commonResponse.data !== null) {
          response.data = commonResponse.data;
        } else if (commonResponse.msg && commonResponse.msg.includes('没有')) {
          // 如果是"没有xxx"的消息，返回空数组
          console.log('后端返回无数据消息:', commonResponse.msg);
          response.data = [];
        } else {
          // 默认返回一个空数组
          response.data = [];
        }
      } else {
        // 业务逻辑错误，将消息转换为错误抛出
        console.error('API 业务错误:', commonResponse.msg);
        return Promise.reject(new Error(commonResponse.msg || '未知错误'));
      }
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // 未授权，清除 token 并重定向到登录页
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// 获取当前登录用户名
const getCurrentUsername = (): string | null => {
  const user = localStorage.getItem('user');
  if (user) {
    try {
      const userData = JSON.parse(user);
      return userData.username || null;
    } catch (e) {
      console.error('Failed to parse user data', e);
      return null;
    }
  }
  return null;
};

// Cart相关接口
export const cartApi = {
  // 获取购物车
  getCart: () => {
    const username = getCurrentUsername();
    if (!username) {
      return Promise.reject(new Error('用户未登录'));
    }
    return api.get('/cart', {
      headers: {
        'X-User-Name': username,
        'username': username
      }
    });
  },
  // 更新购物车
  updateCart: (data: any) => {
    const username = getCurrentUsername();
    if (!username) {
      return Promise.reject(new Error('用户未登录'));
    }
    return api.put('/cart', data, {
      headers: {
        'X-User-Name': username,
        'username': username
      }
    });
  },
  // 清空购物车
  deleteCart: () => {
    const username = getCurrentUsername();
    if (!username) {
      return Promise.reject(new Error('用户未登录'));
    }
    return api.delete('/cart', { 
      headers: {
        'X-User-Name': username,
        'username': username
      }
    });
  },
  // 添加商品到购物车
  addItem: (itemId: string) => {
    const username = getCurrentUsername();
    if (!username) {
      return Promise.reject(new Error('用户未登录'));
    }
    
    console.log('发送添加商品请求，商品ID:', itemId, '用户名:', username);
    
    // 使用自定义头部传递username
    return api.post(`/cart/items/${itemId}`, null, {
      headers: {
        'X-User-Name': username,
        'username': username
      }
    });
  },
  // 从购物车移除商品
  removeItem: (itemId: string) => {
    const username = getCurrentUsername();
    if (!username) {
      return Promise.reject(new Error('用户未登录'));
    }
    return api.delete(`/cart/items/${itemId}`, { 
      headers: {
        'X-User-Name': username,
        'username': username
      }
    });
  },
  // 更新购物车商品数量
  updateItemQuantity: (itemId: string, quantity: number) => {
    const username = getCurrentUsername();
    if (!username) {
      return Promise.reject(new Error('用户未登录'));
    }
    // 修改为使用URL参数而不是请求体传递quantity
    return api.put(`/cart/items/${itemId}?quantity=${quantity}`, null, { 
      headers: {
        'X-User-Name': username,
        'username': username
      }
    });
  },
};

// Catalog相关接口
export const catalogApi = {
  // 获取所有分类
  getCategories: () => api.get('/catalog/viewCategory'),
  // 获取所有产品（不按分类）
  getAllProducts: () => api.get('/catalog/products'),
  // 获取所有产品名称（用于搜索建议）
  getAllProductNames: async () => {
    try {
      // 先获取所有分类
      const categoriesResponse = await api.get('/catalog/viewCategory');
      if (!categoriesResponse || !categoriesResponse.data) {
        return [];
      }
      
      const categories = Array.isArray(categoriesResponse.data) ? categoriesResponse.data : [];
      console.log('获取到分类:', categories);
      
      // 存储所有产品
      let allProducts = [];
      
      // 对每个分类获取产品
      for (const category of categories) {
        const categoryId = category.categoryId;
        try {
          const productsResponse = await api.get(`/catalog/viewCategory/${categoryId}/viewProduct`);
          if (productsResponse && productsResponse.data) {
            const products = Array.isArray(productsResponse.data) ? productsResponse.data : [];
            console.log(`分类 ${categoryId} 的产品:`, products);
            
            const formattedProducts = products.map(product => ({
              id: product.productId,
              name: product.name || product.productId,
              categoryId: product.categoryId,
              price: product.listPrice
            }));
            
            allProducts = [...allProducts, ...formattedProducts];
          }
        } catch (error) {
          console.warn(`获取分类 ${categoryId} 的产品失败:`, error);
        }
      }
      
      return allProducts;
    } catch (error) {
      console.error('获取产品名称失败:', error);
      return [];
    }
  },
  // 获取分类下的产品
  getProductsByCategory: (categoryId: string) => 
    api.get(`/catalog/viewCategory/${categoryId}/viewProduct`),
  // 获取分类下的产品列表（同上，保持兼容）
  getProductList: (categoryId: string) => 
    api.get(`/catalog/viewCategory/${categoryId}/viewProduct`),
  // 获取单个产品
  getProduct: (productId: string) => 
    api.get(`/catalog/viewProduct/${productId}`),
  // 获取产品下的商品
  getItemsByProduct: (productId: string) => 
    api.get(`/catalog/viewProduct/${productId}/viewItem`),
  // 获取产品下的商品列表（同上，保持兼容）
  getItemList: (productId: string) => 
    api.get(`/catalog/viewProduct/${productId}/viewItem`),
  // 获取商品详情
  getItem: (itemId: string) => 
    api.get(`/catalog/viewItem/${itemId}`),
  // 搜索产品
  searchProducts: (keyword: string) => 
    api.get(`/catalog/search/${keyword}`),
};

// Order相关接口
export const orderApi = {
  // 创建订单
  createOrder: (data: any) => {
    const username = getCurrentUsername();
    if (!username) {
      return Promise.reject(new Error('用户未登录'));
    }
    return api.post('/order/orders', data, {
      headers: {
        'X-User-Name': username,
        'username': username
      }
    });
  },
  // 获取用户订单
  getUserOrders: () => {
    const username = getCurrentUsername();
    if (!username) {
      return Promise.reject(new Error('用户未登录'));
    }
    
    console.log("调用真实API获取用户订单, 用户名:", username);
    
    // 确保使用真实的API端点
    return api.get('/order/orders', {
      headers: {
        'X-User-Name': username,
        'username': username
      }
    });
  },
  // 获取订单详情
  getOrder: (orderId: string) => {
    const username = getCurrentUsername();
    if (!username) {
      return Promise.reject(new Error('用户未登录'));
    }
    return api.get(`/order/orders/${orderId}`, {
      headers: {
        'X-User-Name': username,
        'username': username
      }
    });
  },
  // 删除订单
  deleteOrder: (orderId: string) => {
    const username = getCurrentUsername();
    if (!username) {
      return Promise.reject(new Error('用户未登录'));
    }
    return api.delete(`/order/orders/${orderId}`, {
      headers: {
        'X-User-Name': username,
        'username': username
      }
    });
  },
  // 更新订单状态
  updateOrderStatus: (orderId: string) => {
    const username = getCurrentUsername();
    if (!username) {
      return Promise.reject(new Error('用户未登录'));
    }
    return api.put(`/order/orders/${orderId}/status`, null, {
      headers: {
        'X-User-Name': username,
        'username': username
      }
    });
  },
};

// User相关接口
export const userApi = {
  // 用户登录
  login: (data: { username: string; password: string }) => 
    api.post('/account/login', data),
  // 获取用户JWT令牌
  getToken: (data: { username: string; password: string }) => 
    api.post('/auth/token', data),
  // 用户注册
  register: (data: any) => api.post('/auth/account', data),
  // 获取登录用户信息
  getUserInfo: () => api.post('/account/get_loginin_account_info'),
  // 检查用户名是否存在
  checkUsername: (username: string) => api.get(`/auth/username/${username}`),
  // 用户退出登录
  logout: () => api.post('/account/signout'),
};

// 获取所有分类（保持向后兼容）
export const getCategories = async () => {
  const response = await api.get('/catalog/viewCategory');
  return response.data;
}; 