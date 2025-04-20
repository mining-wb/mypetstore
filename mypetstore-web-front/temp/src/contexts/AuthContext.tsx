import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi, UserInfo } from '../services/auth';

interface AuthContextType {
  user: UserInfo | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  register: (username: string, password: string, email: string, phone: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // 检查用户是否已登录
    const checkAuth = async () => {
      try {
        const response = await authApi.getUserInfo();
        if (response.code === 200 && response.data) {
          setUser(response.data);
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error('获取用户信息失败:', error);
      }
    };

    checkAuth();
  }, []);

  const login = async (username: string, password: string) => {
    try {
      const [loginResponse, tokenResponse] = await Promise.all([
        authApi.login({ username, password }),
        authApi.getToken({ username, password }),
      ]);

      if (loginResponse.code === 200 && loginResponse.data && tokenResponse.msg === 'success') {
        setUser(loginResponse.data);
        setIsAuthenticated(true);
        // 存储token
        localStorage.setItem('token', tokenResponse.jwt || '');
      } else {
        throw new Error(loginResponse.message || '登录失败');
      }
    } catch (error) {
      console.error('登录失败:', error);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('token');
  };

  const register = async (username: string, password: string, email: string, phone: string) => {
    try {
      const response = await authApi.register({ username, password, email, phone });
      if (response.code !== 200) {
        throw new Error(response.message || '注册失败');
      }
    } catch (error) {
      console.error('注册失败:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}; 