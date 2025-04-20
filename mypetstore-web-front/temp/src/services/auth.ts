import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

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
    const response = await api.post('/account/login', params);
    return response.data;
  },

  // 获取JWT token
  getToken: async (params: LoginParams): Promise<{ msg: string; jwt?: string }> => {
    const response = await api.post('/auth/token', params);
    return response.data;
  },

  // 获取已登录用户信息
  getUserInfo: async (): Promise<ApiResponse<UserInfo>> => {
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
    const response = await api.post('/auth/account', params);
    return response.data;
  },
}; 