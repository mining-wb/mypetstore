import React, { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Product, Category } from '../../types/product';
import { Table, Typography, Spin, message, Empty, Button } from 'antd';
import { HomeOutlined } from '@ant-design/icons';
import { catalogApi } from '../../services/api';
import ImageWithFallback from '../../components/ImageWithFallback';
import './index.less';

const { Title } = Typography;

const ProductList: React.FC = () => {
  const { categoryId } = useParams<{ categoryId: string }>();
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);

  // 获取所有分类
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await catalogApi.getCategories();
        // 确保数据是数组格式
        const categoryData = Array.isArray(response.data) ? response.data : [];
        console.log('分类数据:', categoryData);
        
        // 转换后端返回的数据结构，确保与前端期望的一致
        const formattedCategories = categoryData.map(category => ({
          // 后端可能使用categoryId而不是id
          id: category.id || category.categoryId || `category-${Math.random()}`,
          categoryId: category.categoryId || category.id,
          name: category.name || '未命名分类',
          description: category.description || '暂无描述'
        }));
        
        setCategories(formattedCategories);
      } catch (error) {
        console.error('获取分类列表失败:', error);
        message.error('获取分类列表失败');
        setCategories([]);
      }
    };

    fetchCategories();
  }, []);

  // 获取产品列表
  useEffect(() => {
    const fetchProducts = async () => {
      if (loading === false) setLoading(true);
      
      try {
        // 如果有分类ID，检查是否有效
        if (categoryId) {
          const currentCategoryId = categoryId.toLowerCase();
          
          // 查找匹配的分类
          const foundCategory = categories.find(
            cat => {
              const catId = (cat.id || cat.categoryId || '').toString().toLowerCase();
              return catId === currentCategoryId;
            }
          );
          
          // 设置当前分类
          setCategory(foundCategory || null);
          
          if (foundCategory) {
            // 如果找到有效分类，获取该分类下的产品
            const response = await catalogApi.getProductsByCategory(currentCategoryId);
            const productsData = Array.isArray(response.data) ? response.data : [];
            
            // 转换产品数据
            const formattedProducts = productsData.map(product => ({
              id: product.id || product.productId || `product-${Math.random()}`,
              productId: product.productId || product.id,
              categoryId: product.categoryId || currentCategoryId,
              name: product.name || '未命名产品',
              description: product.description || '暂无描述'
            }));
            
            console.log(`分类 ${currentCategoryId} 的产品数据:`, formattedProducts);
            setProducts(formattedProducts);
          } else {
            // 无效分类ID，显示空列表
            console.warn(`无效的分类ID: ${categoryId}`);
            setProducts([]);
          }
        } else {
          // 如果没有指定分类ID，尝试获取所有产品
          try {
            const response = await catalogApi.getAllProducts();
            const productsData = Array.isArray(response.data) ? response.data : [];
            
            // 转换产品数据
            const formattedProducts = productsData.map(product => ({
              id: product.id || product.productId || `product-${Math.random()}`,
              productId: product.productId || product.id,
              categoryId: product.categoryId || '',
              name: product.name || '未命名产品',
              description: product.description || '暂无描述'
            }));
            
            console.log('所有产品数据:', formattedProducts);
            setProducts(formattedProducts);
            setCategory(null);
          } catch (error) {
            // 如果获取所有产品失败（可能API不支持），获取第一个分类的产品
            console.warn('获取所有产品失败，尝试获取第一个分类的产品');
            if (categories.length > 0) {
              const firstCategory = categories[0];
              const firstCategoryId = (firstCategory.id || firstCategory.categoryId || '').toString().toLowerCase();
              
              if (firstCategoryId) {
                const response = await catalogApi.getProductsByCategory(firstCategoryId);
                const productsData = Array.isArray(response.data) ? response.data : [];
                
                // 转换产品数据
                const formattedProducts = productsData.map(product => ({
                  id: product.id || product.productId || `product-${Math.random()}`,
                  productId: product.productId || product.id,
                  categoryId: product.categoryId || firstCategoryId,
                  name: product.name || '未命名产品',
                  description: product.description || '暂无描述'
                }));
                
                console.log(`默认分类 ${firstCategoryId} 的产品数据:`, formattedProducts);
                setProducts(formattedProducts);
                setCategory(firstCategory);
              } else {
                setProducts([]);
              }
            } else {
              setProducts([]);
            }
          }
        }
      } catch (error) {
        console.error('获取商品列表失败:', error);
        message.error('获取商品列表失败');
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    // 只有分类数据加载完成后才获取产品
    if (categories.length > 0) {
      fetchProducts();
    }
  }, [categoryId, categories]);

  const viewProductDetail = (productId: string) => {
    navigate(`/products/${productId}/items`);
  };

  const goToCatalog = () => {
    navigate('/category');
  };

  // 处理描述文本的函数 - 提取图片标签后的实际描述
  const extractDescription = (description: string): string => {
    if (!description) return '';
    
    // 如果描述包含图片标签
    if (description.includes('<image') || description.includes('<img')) {
      // 匹配图片标签后面的文本
      const match = description.match(/[>]([^<]+)$/);
      if (match && match[1]) {
        return match[1].trim();
      }
    }
    
    return description;
  };

  // 获取分类对应的banner图片路径
  const getCategoryBanner = (categoryId: string): string => {
    const id = categoryId?.toLowerCase() || '';
    
    switch (id) {
      case 'birds':
        return '/images/banner_birds.gif';
      case 'cats':
        return '/images/banner_cats.gif';
      case 'dogs':
        return '/images/banner_dogs.gif';
      case 'fish':
        return '/images/banner_fish.gif';
      case 'reptiles':
        return '/images/banner_reptiles.gif';
      default:
        return '/images/banner_birds.gif'; // 默认使用birds的banner
    }
  };

  // 修改表格列定义
  const columns = [
    {
      title: '产品ID',
      dataIndex: 'productId',
      key: 'productId',
      width: '20%',
      render: (productId: string) => (
        <Link to={`/products/${productId}/items`} className="product-id-link">{productId}</Link>
      ),
    },
    {
      title: '名称',
      dataIndex: 'name',
      key: 'name',
      width: '30%',
    },
    {
      title: '描述',
      dataIndex: 'description',
      key: 'description',
      width: '50%',
      render: (description: string) => extractDescription(description)
    }
  ];

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
        <Spin size="large" />
      </div>
    );
  }

  // 确保categories是数组
  const validCategories = categories.filter(cat => cat && (cat.id || cat.categoryId));

  return (
    <div className="product-container classic-style">
      {/* 返回分类页面按钮 */}
      <div className="back-to-category">
        <Link to="/category" className="back-link">返回所有分类</Link>
      </div>

      {/* 分类导航栏 */}
      <div className="category-navigation">
        {validCategories.map((cat, index) => {
          const catId = (cat.id || cat.categoryId || '').toString().toLowerCase();
          return (
            <React.Fragment key={catId || index}>
              <Link to={`/products/${catId}`} className="nav-link">{cat.name}</Link>
              {index < validCategories.length - 1 && <span className="separator">|</span>}
            </React.Fragment>
          );
        })}
      </div>

      {/* 分类标题和Banner */}
      {category && (
        <div className="category-header">
          {/* 使用横幅图片 */}
          <div className="category-banner">
            <img 
              src={getCategoryBanner(category.categoryId || categoryId || '')} 
              alt={category.name} 
              className="banner-image"
            />
          </div>
          
          {/* 分类标题 */}
          <div className="category-title">
            <h2>{category.name}</h2>
          </div>
        </div>
      )}

      {/* 产品列表表格 */}
      <div className="product-table-container">
        {products.length > 0 ? (
          <Table
            className="classic-table"
            dataSource={products}
            columns={columns}
            rowKey={record => record.productId || record.id || Math.random().toString()}
            pagination={false}
            size="middle"
            bordered
          />
        ) : (
          <Empty description={categoryId ? `此分类下暂无产品数据` : `暂无产品数据`} />
        )}
      </div>
    </div>
  );
};

export default ProductList; 