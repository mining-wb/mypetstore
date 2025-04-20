import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { Layout, message } from 'antd';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import Header from './components/Header/Header';
import Footer from './components/Footer';
import Welcome from './pages/Welcome';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Register from './pages/Register';
import Account from './pages/Account';
import Help from './pages/Help';
import CategoryList from './pages/Category';
import ItemDetail from './pages/ItemDetail';
import SearchResults from './pages/Search';
import Order from './pages/Order';
import NotFound from './pages/NotFound';
import './App.less';

const { Content } = Layout;

// 错误边界组件
class ErrorBoundary extends Component<{children: ReactNode}> {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('React错误边界捕获到错误:', error, errorInfo);
    message.error('应用发生错误，请刷新页面重试');
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', textAlign: 'center' }}>
          <h2>应用出现问题</h2>
          <p>请刷新页面或返回首页</p>
          <button onClick={() => window.location.href = '/'}>
            返回首页
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

const App: React.FC = () => {
  const location = useLocation();
  const isWelcomePage = location.pathname === '/';

  return (
    <ErrorBoundary>
      <AuthProvider>
        <CartProvider>
          <Layout style={{ minHeight: '100vh' }}>
            {!isWelcomePage && <Header />}
            <Content style={{ paddingTop: isWelcomePage ? 0 : '60px' }}>
              <Routes>
                <Route path="/" element={<Welcome />} />
                <Route path="/home" element={<Home />} />
                <Route path="/category" element={<CategoryList />} />
                <Route path="/products" element={<Products />} />
                <Route path="/products/:categoryId" element={<Products />} />
                <Route path="/products/:productId/items" element={<ProductDetail />} />
                <Route path="/items/:itemId" element={<ItemDetail />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/order" element={<Order />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/account" element={<Account />} />
                <Route path="/help" element={<Help />} />
                <Route path="/search/:keyword" element={<SearchResults />} />
                {/* 将原来的404重定向改为使用NotFound组件 */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Content>
          </Layout>
        </CartProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
};

export default App; 