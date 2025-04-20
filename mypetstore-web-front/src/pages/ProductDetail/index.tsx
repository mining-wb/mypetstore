import React, { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Button, message, Spin, Card, Typography, Row, Col, Table } from 'antd';
import { LeftOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import { Product, Item } from '../../types/product';
import { useCart } from '../../contexts/CartContext';
import { catalogApi } from '../../services/api';
import ImageWithFallback from '../../components/ImageWithFallback';
import './index.less';

const { Title, Text } = Typography;

const ProductDetail: React.FC = () => {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProductAndItems = async () => {
      if (!productId) {
        navigate('/');
        return;
      }

      try {
        setLoading(true);
        const [productResponse, itemsResponse] = await Promise.all([
          catalogApi.getProduct(productId),
          catalogApi.getItemsByProduct(productId)
        ]);
        
        // 处理并格式化产品数据
        const productData = productResponse.data;
        if (productData) {
          // 确保产品数据格式正确
          setProduct({
            id: productData.id || productData.productId || productId,
            productId: productData.productId || productData.id || productId,
            categoryId: productData.categoryId || '',
            name: productData.name || '未命名产品',
            description: productData.description || '暂无描述'
          });
        }
        
        // 处理并格式化商品数据，保留原始库存数据
        const itemsData = Array.isArray(itemsResponse.data) ? itemsResponse.data : [];
        const formattedItems = itemsData.map(item => ({
          id: item.id || item.itemId || `item-${Math.random()}`,
          itemId: item.itemId || item.id || `item-${Math.random()}`,
          productId: item.productId || productId,
          listPrice: item.listPrice || 0,
          unitCost: item.unitCost || 0,
          supplierId: item.supplierId || 0,
          status: item.status || '',
          attribute1: item.attribute1 || '',
          attribute2: item.attribute2 || '',
          attribute3: item.attribute3 || '',
          attribute4: item.attribute4 || '',
          attribute5: item.attribute5 || '',
          quantity: item.quantity || 0,
          // 使用attribute5字段作为图片URL
          image: item.attribute5 || ''
        }));
        
        setItems(formattedItems);
      } catch (error) {
        console.error('获取商品详情失败:', error);
        message.error('获取商品详情失败');
      } finally {
        setLoading(false);
      }
    };

    fetchProductAndItems();
  }, [productId, navigate]);

  const handleAddToCart = async (item: Item) => {
    try {
      await addToCart({
        itemId: item.itemId || item.id,
        productId: item.productId,
        name: (product?.name || '') + ' (' + (item.attribute1 || '') + ')',
        price: item.listPrice,
        inStock: item.quantity > 0,
        image: item.image
      });
      message.success('成功添加到购物车');
    } catch (error) {
      console.error('添加到购物车失败:', error);
      message.error('添加到购物车失败');
    }
  };

  const handleGoBack = () => {
    if (product?.categoryId) {
      navigate(`/products/${product.categoryId.toLowerCase()}`);
    } else {
      navigate('/');
    }
  };

  const viewItemDetail = (itemId: string) => {
    navigate(`/items/${itemId}`);
  };

  const columns = [
    {
      title: '商品ID',
      dataIndex: 'itemId',
      key: 'itemId',
      width: '15%',
      render: (text: string) => (
        <a onClick={() => viewItemDetail(text)}>{text}</a>
      ),
    },
    {
      title: '描述',
      key: 'description',
      width: '40%',
      render: (record: Item) => (
        <span>
          {record.attribute1} {record.attribute2} {record.attribute3} {record.attribute4} {product?.name}
        </span>
      ),
    },
    {
      title: '价格',
      dataIndex: 'listPrice',
      key: 'listPrice',
      width: '15%',
      render: (price: number) => `¥${price.toFixed(2)}`,
    },
    {
      title: '库存',
      dataIndex: 'quantity',
      key: 'quantity',
      width: '15%',
      render: (quantity: number) => (
        <span>{quantity}</span>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: '15%',
      render: (record: Item) => (
        <Button
          type="primary"
          icon={<ShoppingCartOutlined />}
          onClick={() => handleAddToCart(record)}
          disabled={record.quantity <= 0}
        >
          加入购物车
        </Button>
      ),
    },
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!product) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <Text>商品不存在或已被删除</Text>
        <div style={{ marginTop: '20px' }}>
          <Button type="primary" onClick={() => navigate('/')}>返回首页</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="product-detail">
      {/* 返回按钮 */}
      <div className="back-button">
        <Button 
          type="link" 
          icon={<LeftOutlined />} 
          onClick={handleGoBack}
          style={{ marginBottom: '20px' }}
        >
          返回
        </Button>
      </div>

      {/* 产品信息 */}
      <Card className="product-info">
        <Title level={2}>{product.name}</Title>
        <div className="product-description">
          {product.description && product.description.includes('http') ? (
            <ImageWithFallback
              src={product.description}
              alt={product.name}
              style={{ maxWidth: '100%', maxHeight: '300px' }}
              fallbackSrc="/images/placeholder.png"
            />
          ) : (
            <div dangerouslySetInnerHTML={{ __html: product.description }} />
          )}
        </div>
      </Card>

      {/* 商品列表 */}
      <Card className="items-list" title="商品列表" style={{ marginTop: '20px' }}>
        {items.length > 0 ? (
          <Table
            columns={columns}
            dataSource={items}
            rowKey="itemId"
            pagination={false}
            bordered
            size="middle"
            className="items-table"
          />
        ) : (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <Text>暂无商品</Text>
          </div>
        )}
      </Card>
    </div>
  );
};

export default ProductDetail;