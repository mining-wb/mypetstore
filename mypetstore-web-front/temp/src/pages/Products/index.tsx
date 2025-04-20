import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Table, Typography } from 'antd';
import { catalogApi } from '../../services/api';
import { Product } from '../../types';
import './index.less';

const { Title } = Typography;

const Products: React.FC = () => {
  const { categoryId } = useParams<{ categoryId: string }>();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await catalogApi.getProductList(categoryId || '');
        setProducts(response.data);
      } catch (error) {
        console.error('获取商品列表失败:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [categoryId]);

  const columns = [
    {
      title: '商品ID',
      dataIndex: 'id',
      key: 'id',
      render: (text: string, record: Product) => (
        <Link to={`/products/${record.id}/items`}>{text}</Link>
      ),
    },
    {
      title: '商品名称',
      dataIndex: 'name',
      key: 'name',
    },
  ];

  return (
    <div className="products-container">
      <div id="BackLink">
        <Link to="/">返回首页</Link>
      </div>

      <div id="Catalog">
        <Title level={2}>商品列表</Title>
        
        <Table
          columns={columns}
          dataSource={products}
          rowKey="id"
          loading={loading}
          pagination={false}
        />
      </div>
    </div>
  );
};

export default Products; 