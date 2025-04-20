import React, { useState, useCallback, useMemo } from 'react';
import { Card, Table, Button, InputNumber, Empty, Typography, message, Popconfirm, Space, Avatar } from 'antd';
import { DeleteOutlined, LoadingOutlined, ShoppingOutlined, ClearOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useCart } from '../../contexts/CartContext';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import ImageWithFallback from '../../components/ImageWithFallback';
import './index.less';

const { Title, Text } = Typography;

// 单独提取出来的CartItem组件，用于局部刷新
const CartItemRow = React.memo(({ record, updateQuantity, removeFromCart }) => {
  const [localLoading, setLocalLoading] = useState(false);
  
  const handleQuantityChange = useCallback((value) => {
    if (value !== null) {
      setLocalLoading(true);
      // 延迟重置loading状态，给用户一个视觉反馈
      updateQuantity(record.itemId, value);
      setTimeout(() => setLocalLoading(false), 300);
    }
  }, [record.itemId, updateQuantity]);
  
  return (
    <>
      <div className="product-info">
        <div className="product-image">
          {record.image ? (
            <ImageWithFallback
              src={record.image}
              alt={record.name}
              style={{ width: 60, height: 60, objectFit: 'cover' }}
              fallback="https://gw.alipayobjects.com/zos/rmsportal/JiqGstEfoWAOHiTxclqi.png"
            />
          ) : (
            <Avatar shape="square" size={60} icon={<ShoppingOutlined />} />
          )}
        </div>
        <div className="product-details">
          <Link to={`/products/${record.productId}`} className="product-name">
            {record.name}
          </Link>
          <div className="product-id">商品ID: {record.itemId}</div>
        </div>
      </div>
    </>
  );
});

const Cart: React.FC = () => {
  const { cart, removeFromCart, updateQuantity, loading: globalLoading, clearCart } = useCart();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  // 为每个商品项创建一个局部loading状态
  const [loadingItems, setLoadingItems] = useState({});

  const handleCheckout = async () => {
    if (!user) {
      message.warning('请先登录');
      navigate('/login');
      return;
    }
    if (!cart || cart.items.length === 0) {
      message.warning('购物车为空');
      return;
    }

    setCheckoutLoading(true);
    // 添加1秒的延迟效果
    await new Promise(resolve => setTimeout(resolve, 1000));
    setCheckoutLoading(false);
    navigate('/order');
  };

  const handleClearCart = () => {
    if (cart && cart.items.length > 0) {
      clearCart();
    } else {
      message.info('购物车已经是空的');
    }
  };
  
  // 使用局部loading的更新数量处理函数
  const handleUpdateQuantity = useCallback((itemId, value) => {
    // 设置特定商品的loading状态
    setLoadingItems(prev => ({ ...prev, [itemId]: true }));
    
    // 调用context中的更新函数
    updateQuantity(itemId, value);
    
    // 300ms后重置loading状态，给予视觉反馈
    setTimeout(() => {
      setLoadingItems(prev => ({ ...prev, [itemId]: false }));
    }, 300);
  }, [updateQuantity]);

  // 使用useMemo缓存列定义，避免重复创建
  const columns = useMemo(() => [
    {
      title: '商品',
      key: 'product',
      render: (record) => <CartItemRow record={record} updateQuantity={updateQuantity} removeFromCart={removeFromCart} />,
    },
    {
      title: '单价',
      dataIndex: 'price',
      key: 'price',
      render: (price) => (
        <span className="price-tag">¥{price.toFixed(2)}</span>
      ),
    },
    {
      title: '数量',
      dataIndex: 'quantity',
      key: 'quantity',
      render: (_, record) => (
        <InputNumber
          min={1}
          max={99}
          value={record.quantity}
          disabled={loadingItems[record.itemId]}
          onChange={(value) => {
            if (value !== null) {
              handleUpdateQuantity(record.itemId, value);
            }
          }}
          onStep={(value) => {
            if (value !== null) {
              handleUpdateQuantity(record.itemId, value);
            }
          }}
          onPressEnter={(e) => {
            const target = e.target as HTMLInputElement;
            const value = parseInt(target.value);
            if (!isNaN(value) && value > 0) {
              handleUpdateQuantity(record.itemId, value);
            }
          }}
          className="quantity-input"
        />
      ),
    },
    {
      title: '小计',
      key: 'total',
      render: (record) => (
        <span className="subtotal-price">¥{(record.price * record.quantity).toFixed(2)}</span>
      ),
    },
    {
      title: '操作',
      key: 'action',
      render: (record) => (
        <Popconfirm
          title="确定要删除这个商品吗?"
          onConfirm={() => removeFromCart(record.itemId)}
          okText="是"
          cancelText="否"
        >
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            className="delete-button"
          >
            删除
          </Button>
        </Popconfirm>
      ),
    },
  ], [handleUpdateQuantity, loadingItems, removeFromCart]);

  // 只在真正需要显示loading状态时才显示
  if (globalLoading && (!cart || !cart.items)) {
    return (
      <div className="cart-container">
        <Card title="购物车" className="cart-card">
          <div className="cart-loading">
            <LoadingOutlined className="loading-icon" /> 
            <p className="loading-text">正在加载购物车...</p>
          </div>
        </Card>
      </div>
    );
  }

  // 如果购物车为null，显示空购物车
  if (!cart) {
    return (
      <div className="cart-container">
        <Card title="购物车" className="cart-card">
          <Empty description="购物车数据加载失败" />
          <div className="empty-actions">
            <Button type="primary" onClick={() => navigate('/category')}>
              <ArrowLeftOutlined /> 返回分类页
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <Card 
        title={
          <div className="cart-header">
            <Title level={4}>我的购物车</Title>
            <Text type="secondary">共 {cart.items.length} 件商品</Text>
          </div>
        } 
        className="cart-card"
        extra={
          <Button 
            icon={<ClearOutlined />} 
            onClick={handleClearCart}
            disabled={!user || cart.items.length === 0}
          >
            清空购物车
          </Button>
        }
      >
        {cart.items.length === 0 ? (
          <div className="empty-cart">
            <Empty 
              description={
                <span className="empty-description">购物车还是空的，去挑选心仪的宠物吧！</span>
              } 
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
            <Button type="primary" size="large" onClick={() => navigate('/category')} className="continue-shopping">
              <ArrowLeftOutlined /> 浏览商品
            </Button>
          </div>
        ) : (
          <>
            <Table
              rowKey="itemId"
              dataSource={cart.items}
              columns={columns}
              pagination={false}
              className="cart-table"
            />
            <div className="cart-footer">
              <div className="cart-summary">
                <div className="summary-line">
                  <span className="summary-label">商品总数:</span>
                  <span className="summary-value">{cart.items.reduce((sum, item) => sum + item.quantity, 0)} 件</span>
                </div>
                <div className="summary-line total-line">
                  <span className="summary-label">总计:</span>
                  <span className="summary-value total-value">¥{cart.total.toFixed(2)}</span>
                </div>
              </div>
              <div className="cart-actions">
                <Button 
                  className="continue-button" 
                  onClick={() => navigate('/category')}
                >
                  <ArrowLeftOutlined /> 继续购物
                </Button>
                <Button
                  type="primary"
                  size="large"
                  onClick={handleCheckout}
                  disabled={!user || cart.items.length === 0 || checkoutLoading}
                  loading={checkoutLoading}
                  icon={checkoutLoading ? <LoadingOutlined /> : null}
                  className="checkout-button"
                >
                  {checkoutLoading ? '处理中...' : '结算'}
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>
    </div>
  );
};

export default Cart; 