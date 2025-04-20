import axios from 'axios';
import { userApi } from './api';
import { User } from '../types';
import { message } from 'antd';

// 修改为指向正确的后端服务器
const API_BASE_URL = 'http://localhost:8088';

// 创建 axios 实例
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// 添加请求拦截器
api.interceptors.request.use(
  (config) => {
    console.log('Request Config:', config);
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error('Request Error:', error);
    return Promise.reject(error);
  }
);

// 添加响应拦截器
api.interceptors.response.use(
  (response) => {
    console.log('Response:', response);
    return response;
  },
  (error) => {
    if (error.response) {
      console.error('Response Error:', error.response.status, error.response.data);
    } else if (error.request) {
      console.error('Request Error:', error.request);
    } else {
      console.error('Error:', error.message);
    }
    return Promise.reject(error);
  }
);

// MD5 加密函数
const md5 = (input: string): string => {
  const crypto = require('crypto');
  return crypto.createHash('md5').update(input).digest('hex');
};

export interface LoginParams {
  username: string;
  password: string;
}

export interface UserInfo {
  username: string;
  email: string;
  phone: string;
}

export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T | null;
}

export const authApi = {
  // 用户登录
  login: async (params: LoginParams): Promise<ApiResponse<UserInfo>> => {
    // 移除基础 URL，使用相对路径
    const response = await api.post('/account/login', params);
    return response.data;
  },

  // 获取JWT token
  getToken: async (params: LoginParams): Promise<{ msg: string; jwt?: string }> => {
    // 移除基础 URL，使用相对路径
    const response = await api.post('/auth/token', params);
    return response.data;
  },

  // 获取已登录用户信息
  getUserInfo: async (): Promise<ApiResponse<UserInfo>> => {
    // 移除基础 URL，使用相对路径
    const response = await api.post('/account/get_loginin_account_info');
    return response.data;
  },

  // 新建用户
  register: async (params: {
    username: string;
    password: string;
    email: string;
    phone: string;
  }): Promise<ApiResponse<null>> => {
    // 移除基础 URL，使用相对路径
    const response = await api.post('/auth/account', params);
    return response.data;
  },
};

export const login = async (username: string, password: string): Promise<User | null> => {
  try {
    // 使用明文密码
    const plainPassword = password;
    
    console.log('登录请求数据:', {
      username,
      password: '******' // 出于安全考虑不显示明文密码
    });
    
    console.log('请求URL:', '/account/login');
    
    const response = await api.post('/account/login', {
      username,
      password: plainPassword,
    });
    
    console.log('登录响应:', response.data);
    
    if (response.data.code === 0 || response.data.status === 0) {
      // 如果响应成功但没有返回用户数据，我们可以创建一个基本用户对象
      if (!response.data.data) {
        // 使用请求中的用户名创建一个简单的用户对象
        const user = {
          username: username,
          email: '',
          firstName: '',
          lastName: '',
        };
        
        // 尝试从后端获取更多用户信息
        try {
          const userInfoResponse = await api.post('/account/get_loginin_account_info');
          console.log('获取用户信息响应:', userInfoResponse.data);
          
          if (userInfoResponse.data.code === 0 && userInfoResponse.data.data) {
            const userData = userInfoResponse.data.data;
            user.email = userData.email || '';
            user.firstName = userData.firstName || '';
            user.lastName = userData.lastName || '';
          }
        } catch (infoError) {
          console.error('获取用户详细信息失败:', infoError);
        }
        
        // 存储用户信息到localStorage
        localStorage.setItem('user', JSON.stringify(user));
        return user;
      }
      
      const data = response.data.data;
      if (data) {
        const user = {
          username: data.username,
          email: data.email,
          firstName: data.firstName,
          lastName: data.lastName,
        };
        // 存储用户信息到localStorage
        localStorage.setItem('user', JSON.stringify(user));
        return user;
      }
    }
    message.error(response.data.message || '登录失败，请检查用户名和密码');
    return null;
  } catch (error: any) {
    console.error('登录错误详情:', error);
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', error.response.data);
    } else if (error.request) {
      console.error('请求错误:', error.request);
    } else {
      console.error('错误消息:', error.message);
    }
    message.error('登录失败，请检查用户名和密码');
    return null;
  }
};

export const register = async (userData: {
  username: string;
  password: string;
  email: string;
  phone: string;
  firstName?: string;
  lastName?: string;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  status?: string;
  languagePreference?: string;
  favouriteCategoryId?: string;
  listOption?: boolean;
  bannerOption?: boolean;
}): Promise<User | null> => {
  try {
    // 构建完整的注册请求对象，确保包含所有必要字段
    const completeUserData = {
      username: userData.username,
      password: userData.password,
      email: userData.email || '',
      phone: userData.phone || '',
      firstName: userData.firstName || '',
      lastName: userData.lastName || '',
      address1: userData.address1 || '',
      address2: userData.address2 || '',
      city: userData.city || '',
      state: userData.state || '',
      zip: userData.zip || '',
      country: userData.country || '',
      // 新增字段，确保与后端期望的格式一致
      status: userData.status || 'OK',  // 使用OK作为默认状态
      languagePreference: userData.languagePreference || 'english',
      favouriteCategoryId: userData.favouriteCategoryId || 'DOGS',
      listOption: userData.listOption !== undefined ? userData.listOption : true,  
      bannerOption: userData.bannerOption !== undefined ? userData.bannerOption : true
    };
    
    console.log('发送注册请求数据:', { ...completeUserData, password: '******' });
    
    // 确保使用完整的URL和正确的路径
    const response = await api.post('/auth/account', completeUserData);
    console.log('注册响应:', response.data);
    
    // 处理后端不同的返回格式
    const user = response.data.data || response.data;
    if (user) {
      // 构建一个统一格式的用户对象
      const userObj = {
        username: userData.username,
        email: userData.email || '',
        phone: userData.phone || '',
        firstName: userData.firstName || user.firstName || '',
        lastName: userData.lastName || user.lastName || '',
      };
      
      // 存储用户信息到localStorage
      localStorage.setItem('user', JSON.stringify(userObj));
      return userObj;
    }
    
    // 如果没有用户数据但请求成功，创建基本用户对象
    if (response.status === 200 || response.status === 201) {
      const basicUser = {
        username: userData.username,
        email: userData.email || '',
        phone: userData.phone || '',
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
      };
      localStorage.setItem('user', JSON.stringify(basicUser));
      return basicUser;
    }
    
    return null;
  } catch (error) {
    console.error('注册失败:', error);
    return null;
  }
};

export const logout = async (): Promise<boolean> => {
  // 移除本地存储的token和用户信息
  localStorage.removeItem('token');
  localStorage.removeItem('user'); 
  
  // 调用后端登出接口
  try {
    await userApi.logout();
    console.log('成功调用后端登出接口');
    return true;
  } catch (error) {
    console.error('登出过程中发生错误:', error);
    return false;
  }
};

export const getCurrentUser = async (): Promise<User | null> => {
  try {
    // 首先尝试从localStorage获取用户信息
    const userStr = localStorage.getItem('user');
    if (userStr) {
      return JSON.parse(userStr) as User;
    }
    
    // 如果本地没有，尝试从后端获取
    const response = await api.post('/account/get_loginin_account_info');
    if (response.data.code === 0 && response.data.data) {
      const userData = response.data.data;
      const user = {
        username: userData.username,
        email: userData.email,
        firstName: userData.firstName || '',
        lastName: userData.lastName || '',
        phone: userData.phone || '',
      };
      // 存储到localStorage
      localStorage.setItem('user', JSON.stringify(user));
      return user;
    }
    return null;
  } catch (error) {
    console.error('获取用户信息失败:', error);
    return null;
  }
};

export const updateUserInfo = async (userData: Partial<User>): Promise<User | null> => {
  try {
    console.log('更新用户信息请求:', JSON.stringify(userData, null, 2));
    
    // 确保必要字段都存在
    if (!userData.username) {
      console.error('更新用户信息错误: 缺少必要的username字段');
      message.error('更新失败：缺少必要的用户名信息');
      return null;
    }
    
    // 确保API路径正确
    const response = await api.put('/account/update', userData);
    
    console.log('更新用户信息响应:', JSON.stringify(response.data, null, 2));
    
    if (response.data && (response.data.code === 0 || response.data.status === 0)) {
      // 获取当前存储的用户信息
      const userStr = localStorage.getItem('user');
      let currentUser = userStr ? JSON.parse(userStr) : { username: userData.username };
      
      // 合并更新的用户信息
      const updatedUser = {
        ...currentUser,
        ...userData,
        ...(response.data.data || {}), // 如果响应中有数据，优先使用响应数据
      };
      
      // 保存更新后的用户信息到localStorage
      localStorage.setItem('user', JSON.stringify(updatedUser));
      
      message.success('更新用户信息成功');
      return updatedUser;
    }
    
    message.error(response.data?.message || '更新用户信息失败');
    return null;
  } catch (error: any) {
    console.error('更新用户信息失败:', error);
    
    if (error.response) {
      console.error('响应状态:', error.response.status);
      console.error('响应数据:', JSON.stringify(error.response.data, null, 2));
      message.error(`更新失败: ${error.response.data?.message || error.message}`);
    } else if (error.request) {
      console.error('请求错误:', error.request);
      message.error('网络请求失败，请检查网络连接');
    } else {
      console.error('错误消息:', error.message);
      message.error(`更新失败: ${error.message}`);
    }
    
    return null;
  }
}; 