import React from 'react';
import { Layout, Menu, Input, Badge } from 'antd';
import { ShoppingCartOutlined, SearchOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import './index.less';

const { Header: AntHeader } = Layout;
const { Search } = Input;

const Header: React.FC = () => {
  const navigate = useNavigate();

  const onSearch = (value: string) => {
    navigate(`/search/${value}`);
  };

  return (
    <AntHeader className="header">
      <div className="logo">
        <Link to="/">MyPetStore</Link>
      </div>
      <Menu theme="dark" mode="horizontal" defaultSelectedKeys={['1']}>
        <Menu.Item key="1">
          <Link to="/">首页</Link>
        </Menu.Item>
        <Menu.Item key="2">
          <Link to="/products">商品</Link>
        </Menu.Item>
      </Menu>
      <div className="header-right">
        <Search
          placeholder="搜索商品"
          onSearch={onSearch}
          style={{ width: 200 }}
          prefix={<SearchOutlined />}
        />
        <Link to="/cart" className="cart-icon">
          <Badge count={0}>
            <ShoppingCartOutlined style={{ fontSize: 24 }} />
          </Badge>
        </Link>
      </div>
    </AntHeader>
  );
};

export default Header; 