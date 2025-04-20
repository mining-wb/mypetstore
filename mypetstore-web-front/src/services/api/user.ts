import axios from 'axios';

interface LoginParams {
  username: string;
  password: string;
}

interface RegisterParams {
  username: string;
  password: string;
  email: string;
  phone: string;
  // 其他可选字段
  firstName?: string;
  lastName?: string;
  address1?: string;
  address2?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
}

export const userApi = {
  // 用户登录
  login: (params: LoginParams) => {
    return axios.post('/account/login', params);
  },

  // JWT登录
  loginWithJWT: (params: LoginParams) => {
    return axios.post('/auth/token', params);
  },

  // 获取登录用户信息
  getLoginUserInfo: () => {
    return axios.post('/account/get_loginin_account_info');
  },

  // 用户注册
  register: (params: RegisterParams) => {
    return axios.post('/auth/account', params);
  },

  // 检查用户名是否存在
  checkUsername: (username: string) => {
    return axios.get(`/auth/username/${username}`);
  },

  // 更新用户信息
  updateUserInfo: (params: Partial<RegisterParams>) => {
    return axios.put('/account/info', params);
  },

  // 退出登录
  logout: () => {
    return axios.post('/account/signout');
  }
}; 