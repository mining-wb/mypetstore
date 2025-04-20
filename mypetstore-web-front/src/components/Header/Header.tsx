import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AutoComplete, Dropdown, MenuProps, Input, Spin, message } from 'antd';
import { ShoppingCartOutlined, UserOutlined, SearchOutlined } from '@ant-design/icons';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import { catalogApi } from '../../services/api';
import './Header.less';

interface ProductSuggestion {
  id: string;
  name: string;
  categoryId?: string;
  price?: number;
}

const Header: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const [searchValue, setSearchValue] = useState<string>('');
  const [searchOptions, setSearchOptions] = useState<{ value: string; label: React.ReactNode; id: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [allProducts, setAllProducts] = useState<ProductSuggestion[]>([]);

  // 初始加载所有产品名称
  useEffect(() => {
    const fetchAllProducts = async () => {
      try {
        setLoading(true);
        const products = await catalogApi.getAllProductNames();
        setAllProducts(products);
        console.log('加载了产品数据:', products.length, '条记录');
      } catch (error) {
        console.error('加载产品数据失败:', error);
        message.error('加载搜索数据失败，请刷新页面重试');
      } finally {
        setLoading(false);
      }
    };

    fetchAllProducts();
  }, []);

  // 直接跳转到产品详情
  const onSearch = (value: string, option?: { id: string }) => {
    if (option?.id) {
      // 如果有产品ID，直接跳转到产品详情页
      navigate(`/products/${option.id}/items`);
      setSearchValue('');
      return;
    }
    
    if (value.trim()) {
      // 先查找匹配的第一个产品
      const matchedProduct = allProducts.find(
        product => product.name.toLowerCase().includes(value.toLowerCase())
      );
      
      if (matchedProduct?.id) {
        // 如果找到匹配的产品，直接跳转到详情页
        navigate(`/products/${matchedProduct.id}/items`);
      } else {
        // 如果没找到，跳转到搜索结果页
        navigate(`/search/${encodeURIComponent(value.trim())}`);
      }
      setSearchValue('');
    }
  };

  // 根据输入的内容过滤产品
  const handleSearch = (value: string) => {
    setSearchValue(value);
    
    if (!value) {
      setSearchOptions([]);
      return;
    }

    const lowerValue = value.toLowerCase();
    // 过滤包含输入值的产品
    const filteredProducts = allProducts.filter(product => 
      product.name.toLowerCase().includes(lowerValue)
    );

    // 转换为 AutoComplete 需要的格式
    const options = filteredProducts.map(product => ({
      value: product.name,
      id: product.id,
      label: (
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>{product.name}</span>
          {product.price ? <span style={{ color: '#999' }}>¥{product.price}</span> : null}
        </div>
      )
    }));

    setSearchOptions(options);
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (error) {
      console.error('退出登录失败:', error);
      message.error('退出登录失败，请重试');
    }
  };

  const menuItems: MenuProps['items'] = [
    {
      key: 'account',
      label: <Link to="/account">我的账户</Link>
    },
    {
      type: 'divider'
    },
    {
      key: 'logout',
      label: '退出登录',
      onClick: handleLogout
    }
  ];

  // 安全地计算购物车数量
  const cartItemCount = cart?.items ? cart.items.reduce((total, item) => total + item.quantity, 0) : 0;

  return (
    <div className="header">
      <div className="left-section">
        <Link to="/home" className="logo"> 
          <img src="/images/logo-topbar.gif" alt="JPetStore" />
          <span className="demo-text">JPetStore Demo</span>
        </Link>
        
        <div className="search-container">
          <AutoComplete
            style={{ width: 200 }}
            options={searchOptions}
            value={searchValue}
            onChange={handleSearch}
            onSelect={(value, option) => onSearch(value, option as any)}
            placeholder="搜索商品"
            allowClear
            notFoundContent={loading ? <Spin size="small" /> : "没有找到匹配商品"}
            backfill
          >
            <Input 
              suffix={
                <SearchOutlined 
                  className="search-icon" 
                  onClick={() => onSearch(searchValue)}
                  style={{ cursor: 'pointer' }}
                />
              } 
              onPressEnter={() => onSearch(searchValue)}
              className="search-input"
            />
          </AutoComplete>
        </div>
      </div>

      <div className="right-section">
        <div className="user-actions">
          {user ? (
            <>
              <Dropdown menu={{ items: menuItems }} placement="bottomRight">
                <span className="user-info" style={{ cursor: 'pointer', color: '#fff' }}>
                  <UserOutlined style={{ marginRight: 8 }} />
                  {user.username}
                </span>
              </Dropdown>
            </>
          ) : (
            <Link to="/login">登录</Link>
          )}
          <span>|</span>
          <Link to="/help">帮助</Link>
          <span>|</span> 
          <Link to="/cart" className="cart-icon">
            <div style={{ position: 'relative' }}>
              <ShoppingCartOutlined style={{ fontSize: '24px', color: '#ff4d4f' }} />
              {cartItemCount > 0 && (
                <div className="custom-badge">
                  {cartItemCount}
                </div>
              )}
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Header; 