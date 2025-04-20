import React, { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Button, message, Spin, Table, Typography, Divider, Image } from 'antd';
import { LeftOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import { Product, Item } from '../../types/product';
import { useCart } from '../../contexts/CartContext';
import { catalogApi } from '../../services/api';
import ImageWithFallback from '../../components/ImageWithFallback';
import './index.less';

const { Title, Text } = Typography;

const ItemDetail: React.FC = () => {
  const { itemId } = useParams<{ itemId: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [item, setItem] = useState<Item | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [inventory, setInventory] = useState<number>(0);

  // 从描述中提取图片路径
  const extractImagePath = (description: string) => {
    if (!description) return null;
    
    const imageTagRegex = /<image\s+src=["']([^"']+)["'][^>]*>/i;
    const imgTagRegex = /<img\s+src=["']([^"']+)["'][^>]*>/i;
    
    const imageMatch = description.match(imageTagRegex) || description.match(imgTagRegex);
    
    if (imageMatch && imageMatch[1]) {
      return imageMatch[1];
    }
    
    return null;
  };

  useEffect(() => {
    const fetchItemAndProduct = async () => {
      if (!itemId) {
        navigate('/');
        return;
      }

      try {
        setLoading(true);
        console.log('正在获取商品数据, itemId:', itemId);
        
        const itemResponse = await catalogApi.getItem(itemId);
        console.log('商品数据原始响应:', itemResponse);
        
        const item = itemResponse.data;
        console.log('处理后的商品数据:', item);
        
        // 不做特殊处理，保留API返回的原始数据
        if (item) {
          setItem(item);
          
          // 获取产品数据
          if (item.productId) {
            console.log('正在获取产品数据, productId:', item.productId);
            const productResponse = await catalogApi.getProduct(item.productId);
            console.log('产品数据:', productResponse.data);
            setProduct(productResponse.data);
            
            // 获取库存信息
            try {
              // 先尝试使用itemList API获取同一产品下的所有items
              const itemsResponse = await catalogApi.getItemsByProduct(item.productId);
              console.log('同产品商品列表:', itemsResponse.data);
              
              // 在返回的商品列表中查找当前商品
              if (itemsResponse.data && Array.isArray(itemsResponse.data)) {
                const currentItemInList = itemsResponse.data.find(
                  (listItem: any) => listItem.itemId === itemId
                );
                
                if (currentItemInList && typeof currentItemInList.quantity !== 'undefined') {
                  console.log('从列表中找到的库存信息:', currentItemInList.quantity);
                  setInventory(currentItemInList.quantity);
                }
              }
            } catch (error) {
              console.error('获取库存信息失败:', error);
            }
          } else {
            message.error('商品缺少产品信息');
          }
        } else {
          message.error('未找到商品数据');
        }
      } catch (error) {
        console.error('获取商品详情失败:', error);
        message.error('获取商品详情失败');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };

    fetchItemAndProduct();
  }, [itemId, navigate]);

  const handleAddToCart = async () => {
    if (!item || !product) return;

    try {
      await addToCart({
        itemId: item.itemId || item.id,
        productId: item.productId,
        name: (product.name || '') + ' (' + (item.attribute1 || '') + ')',
        price: item.listPrice,
        inStock: inventory > 0,
        image: item.attribute5 || ''
      });
      message.success('成功添加到购物车');
    } catch (error) {
      console.error('添加到购物车失败:', error);
      message.error('添加到购物车失败');
    }
  };

  const handleGoBack = () => {
    if (product) {
      navigate(`/products/${product.productId}/items`);
    } else {
      navigate('/');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!item || !product) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Text>商品不存在或已被删除</Text>
        <div style={{ marginTop: '20px' }}>
          <Button type="primary" onClick={() => navigate('/')}>返回首页</Button>
        </div>
      </div>
    );
  }

  // 使用state中的库存值
  const stockStatusText = inventory > 0 ? `有库存 (${inventory})` : '缺货';
  
  // 提取图片路径
  const imagePath = extractImagePath(product.description);

  // 商品信息表格数据
  const itemDetails = [
    { label: '商品ID', value: item.itemId },
    { label: '产品ID', value: product.productId },
    { label: '产品名称', value: product.name },
    { label: '价格', value: `¥${item.listPrice.toFixed(2)}` },
    { label: '库存状态', value: stockStatusText },
  ];

  return (
    <div className="item-detail-container">
      {/* 返回链接 */}
      <div className="back-link">
        <Link to={`/products/${product.productId}/items`}>
          <LeftOutlined /> 返回到{product.name}
        </Link>
      </div>

      {/* 主标题 */}
      <Title level={2} className="main-title">
        {item.attribute1} {item.attribute2} {item.attribute3} {item.attribute4} {product.name}
      </Title>

      <div className="item-main-content">
        {/* 左侧图片 */}
        <div className="item-image-column">
          {imagePath ? (
            <img 
              src={imagePath} 
              alt={`${product.name} 图片`} 
              className="item-image"
              style={{ maxWidth: '200px', border: '1px solid #ddd' }}
              onError={(e) => {
                console.error('图片加载失败，使用占位图:', e);
                setImageError(true);
              }}
            />
          ) : (
            <div className="placeholder-image" style={{ 
              width: '200px', 
              height: '200px', 
              background: '#f0f0f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#999',
              border: '1px solid #ddd'
            }}>
              {product.name} 图片
            </div>
          )}
        </div>

        {/* 右侧信息表格 */}
        <div className="item-info-column">
          <table className="info-table">
            <tbody>
              {itemDetails.map((detail, index) => (
                <tr key={index}>
                  <th>{detail.label}</th>
                  <td>{detail.value}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* 添加到购物车按钮 */}
          <div className="add-to-cart">
            <Button
              type="primary"
              icon={<ShoppingCartOutlined />}
              onClick={handleAddToCart}
              className="cart-button"
              disabled={inventory <= 0}
            >
              加入购物车
            </Button>
            {inventory <= 0 && (
              <div style={{ color: 'red', marginTop: '10px' }}>
                此商品已无库存
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 产品介绍 */}
      <div className="product-description-section">
        <Divider orientation="left">产品介绍</Divider>
        <div className="description-content">
          <p className="description-text">
            {typeof product.description === 'string' 
              ? product.description.replace(/<[^>]*>/g, '') 
              : 'Great companion for up to 75 years'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ItemDetail; 