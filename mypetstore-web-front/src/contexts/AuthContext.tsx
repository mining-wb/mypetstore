import React, { createContext, useContext, useState, useEffect } from 'react';
import { message } from 'antd';
import { User } from '../types';
import { login, register, logout, getCurrentUser, updateUserInfo } from '../services/auth';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  register: (userData: User) => Promise<boolean>;
  logout: () => Promise<void>;
  updateUserInfo: (userData: Partial<User>) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    // 从localStorage初始化用户信息
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // 如果已有用户信息，不需要再请求
    if (user) return;
    
    // 否则尝试从后端获取用户信息
    const fetchUser = async () => {
      try {
        const currentUser = await getCurrentUser();
        if (currentUser) {
          setUser(currentUser);
        }
      } catch (error) {
        console.error('获取用户信息失败:', error);
      }
    };
    
    fetchUser();
  }, [user]);

  const handleLogin = async (username: string, password: string) => {
    try {
      setLoading(true);
      const result = await login(username, password);
      if (result) {
        setUser(result);
        message.success('登录成功！');
        return true;
      } else {
        message.error('用户名或密码错误！');
        return false;
      }
    } catch (error) {
      message.error('登录失败，请重试！');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (userData: User) => {
    try {
      setLoading(true);
      const result = await register(userData);
      if (result) {
        setUser(result);
        message.success('注册成功！');
        return true;
      } else {
        message.error('注册失败，请重试！');
        return false;
      }
    } catch (error) {
      message.error('注册失败，请重试！');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      const result = await logout();
      if (result) {
        setUser(null);
        message.success('已退出登录');
        // 等待一小段时间确保状态更新完成
        setTimeout(() => {
          window.location.reload();
        }, 300);
      } else {
        message.error('退出登录失败，请重试');
      }
    } catch (error) {
      console.error('退出登录出错:', error);
      message.error('退出登录失败，请重试');
    }
  };

  const handleUpdateUserInfo = async (userData: Partial<User>) => {
    try {
      if (!user) return false;
      setLoading(true);
      
      const result = await updateUserInfo(userData);
      if (result) {
        setUser(result);
        message.success('个人信息更新成功！');
        return true;
      }
      message.error('更新失败，请重试！');
      return false;
    } catch (error) {
      message.error('更新失败，请重试！');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    loading,
    login: handleLogin,
    register: handleRegister,
    logout: handleLogout,
    updateUserInfo: handleUpdateUserInfo,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}; 